export type EntityStatus = 'active' | 'inactive' | 'suspended' | 'banned' | 'deleted'
export type GlobalRole = 'member' | 'moderator' | 'staff' | 'owner'

export const STATUS_META: Record<EntityStatus, { label: string; color: string; dotColor: string; softBg: string }> = {
    active: {
        label: '正常',
        color: '#0a8b60',
        dotColor: '#10b981',
        softBg: 'rgba(16, 185, 129, 0.13)'
    },
    inactive: {
        label: '不活跃',
        color: '#6c6c75',
        dotColor: '#71717a',
        softBg: 'rgba(113, 113, 122, 0.12)'
    },
    suspended: {
        label: '暂挂',
        color: '#b0590a',
        dotColor: '#f59e0b',
        softBg: 'rgba(245, 158, 11, 0.14)'
    },
    banned: {
        label: '封禁',
        color: '#d12a2a',
        dotColor: '#ef4444',
        softBg: 'rgba(239, 68, 68, 0.12)'
    },
    deleted: {
        label: '已删除',
        color: '#d12a2a',
        dotColor: '#ef4444',
        softBg: 'rgba(239, 68, 68, 0.12)'
    }
}

export const ROLE_LABEL: Record<GlobalRole, string> = {
    owner: 'Owner',
    staff: 'Staff',
    moderator: 'Moderator',
    member: 'Member'
}

export const ROLE_LEVEL: Record<GlobalRole, number> = {
    member: 0,
    moderator: 1,
    staff: 2,
    owner: 3
}

export const canOperateTarget = (
    operatorId: string | undefined,
    operatorRole: GlobalRole | undefined,
    targetId: string,
    targetRole: GlobalRole
): boolean => {
    if (!operatorId || !operatorRole) return false
    if (operatorId === targetId) return false
    return ROLE_LEVEL[operatorRole] > ROLE_LEVEL[targetRole]
}

export const canChangeRole = (
    operatorId: string | undefined,
    operatorRole: GlobalRole | undefined,
    targetId: string,
    targetRole: GlobalRole
): boolean => {
    if (!operatorId || operatorRole !== 'owner') return false
    if (operatorId === targetId) return false
    return targetRole !== 'owner'
}

const toDate = (input?: Date | string | null): Date | null => {
    if (!input) return null
    const d = input instanceof Date ? input : new Date(input)
    return Number.isNaN(d.getTime()) ? null : d
}

const pad2 = (n: number) => String(n).padStart(2, '0')

export const formatFullDateTime = (input?: Date | string | null): string => {
    const d = toDate(input)
    if (!d) return '-'
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

export const formatAuditTime = (input?: Date | string | null): string => {
    const d = toDate(input)
    if (!d) return '-'
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

export const formatShortDate = (input?: Date | string | null): string => {
    const d = toDate(input)
    if (!d) return '-'
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export const formatLoginTime = (input?: Date | string | null): string => {
    const d = toDate(input)
    if (!d) return '从未登录'

    const now = new Date()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const yesterdayStart = todayStart - 86400 * 1000
    const ts = d.getTime()

    if (ts >= todayStart) {
        return `今天 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
    }
    if (ts >= yesterdayStart) {
        return `昨天 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
    }
    if (d.getFullYear() === now.getFullYear()) {
        return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
    }
    return formatShortDate(d)
}

export const formatRelativeTime = (input?: Date | string | null): string => {
    const d = toDate(input)
    if (!d) return '-'
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000)
    if (diffSec < 60) return '刚刚'
    const diffMin = Math.floor(diffSec / 60)
    if (diffMin < 60) return `${diffMin} 分钟前`
    const diffHour = Math.floor(diffMin / 60)
    if (diffHour < 24) return `${diffHour} 小时前`
    const diffDay = Math.floor(diffHour / 24)
    if (diffDay < 30) return `${diffDay} 天前`
    return formatShortDate(d)
}

export const formatNumber = (n: number | undefined | null): string => {
    if (n === undefined || n === null || Number.isNaN(n)) return '0'
    return n.toLocaleString('en-US')
}

export const extractHostname = (url?: string | null): string => {
    if (!url) return '未设置域名'
    try {
        return new URL(url).host
    } catch {
        return url
    }
}

export const formatShortScope = (scope: string): string => {
    return scope.replace(/^passport:identity:/, '')
}

export const isSensitiveScope = (scope: string): boolean => {
    return scope === 'passport:identity:email' || scope === 'passport:identity:real_id'
}

export const truncateId = (id?: string | null, head = 8, tail = 6): string => {
    if (!id) return '-'
    if (id.length <= head + tail + 3) return id
    return `${id.slice(0, head)}…${id.slice(-tail)}`
}

export const buildPageList = (current: number, totalPages: number): Array<number | 'ellipsis'> => {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    const pages: Array<number | 'ellipsis'> = [1]
    const left = Math.max(2, current - 1)
    const right = Math.min(totalPages - 1, current + 1)

    if (left > 2) pages.push('ellipsis')
    for (let i = left; i <= right; i++) {
        pages.push(i)
    }
    if (right < totalPages - 1) pages.push('ellipsis')
    pages.push(totalPages)
    return pages
}

export const summarizeAuditDetails = (details: unknown): string => {
    if (!details || typeof details !== 'object') return ''
    const obj = details as Record<string, unknown>
    const parts: string[] = []
    for (const [k, v] of Object.entries(obj)) {
        if (parts.length >= 2) break
        if (v === null || v === undefined) continue
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
            parts.push(`${k}: ${String(v)}`)
        } else if (typeof v === 'object') {
            const nested = v as Record<string, unknown>
            if ('former' in nested && 'current' in nested) {
                parts.push(`${k}: ${String(nested.former ?? 'null')} → ${String(nested.current ?? 'null')}`)
            } else {
                const subEntries = Object.entries(nested)
                    .slice(0, 2)
                    .map(([sk, sv]) => {
                        if (
                            sv &&
                            typeof sv === 'object' &&
                            'former' in (sv as Record<string, unknown>) &&
                            'current' in (sv as Record<string, unknown>)
                        ) {
                            const sObj = sv as Record<string, unknown>
                            return `${sk}: ${String(sObj.former ?? 'null')} → ${String(sObj.current ?? 'null')}`
                        }
                        return `${sk}: ${typeof sv === 'object' ? JSON.stringify(sv) : String(sv)}`
                    })
                if (subEntries.length > 0) parts.push(subEntries.join(' · '))
            }
        }
    }
    return parts.join(' · ')
}
