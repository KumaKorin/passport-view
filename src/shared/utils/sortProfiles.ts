export interface SortableProfileMeta {
    isPrimary: boolean
    createdAt?: Date | string | number | null
}

const toTimestamp = (value?: Date | string | number | null): number | null => {
    if (value === undefined || value === null) return null
    if (typeof value === 'number') return Number.isNaN(value) ? null : value
    const ms = value instanceof Date ? value.getTime() : new Date(value).getTime()
    return Number.isNaN(ms) ? null : ms
}

/**
 * 统一身份排序规则：
 * 1. 主要身份 (isPrimary = true) 始终排在第一位
 * 2. 其余按注册时间 (createdAt) 升序排序（越早注册越靠前）；缺失时间戳时保持原顺序
 */
export const sortProfilesByPrimaryAndCreatedAt = <T>(
    items: readonly T[],
    selector: (item: T) => SortableProfileMeta
): T[] => {
    return items
        .map((item, index) => ({ item, index, meta: selector(item) }))
        .sort((a, b) => {
            if (a.meta.isPrimary !== b.meta.isPrimary) {
                return a.meta.isPrimary ? -1 : 1
            }

            const timeA = toTimestamp(a.meta.createdAt)
            const timeB = toTimestamp(b.meta.createdAt)

            if (timeA !== null && timeB !== null && timeA !== timeB) {
                return timeA - timeB
            }
            if (timeA !== null && timeB === null) return -1
            if (timeA === null && timeB !== null) return 1

            return a.index - b.index
        })
        .map(({ item }) => item)
}
