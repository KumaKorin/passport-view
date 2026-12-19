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

/**
 * 紧凑相对/近期时间格式化：刚刚 / N 分钟前 / N 小时前 / 昨天 HH:mm / MM-dd HH:mm
 */
export const formatCompactActivityTime = (value?: Date | string | number | null): string => {
    if (value === undefined || value === null || value === '' || value === '-') return '-'
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)

    const now = Date.now()
    const diffSec = Math.floor((now - date.getTime()) / 1000)

    if (diffSec > -60 && diffSec < 60) return '刚刚'
    if (diffSec >= 60 && diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`
    if (diffSec >= 3600 && diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`

    const nowDate = new Date(now)
    const todayStart = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime()
    const yesterdayStart = todayStart - 86400 * 1000

    if (date.getTime() >= yesterdayStart && date.getTime() < todayStart) {
        return `昨天 ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    if (date.getFullYear() === nowDate.getFullYear()) {
        return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    return `${date.getFullYear()}/${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`
}
