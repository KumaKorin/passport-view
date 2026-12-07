const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * 统一时间格式化：yyyy/mm/dd hh:mm:ss（24 小时制，不受浏览器系统语言影响）
 */
export const formatDateTime = (value?: Date | string | number | null): string => {
    if (value === undefined || value === null || value === '' || value === '-') return '-'
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)

    return `${date.getFullYear()}/${pad2(date.getMonth() + 1)}/${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`
}
