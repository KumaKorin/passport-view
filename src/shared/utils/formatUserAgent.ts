/**
 * 将原始 User-Agent 解析为简洁的「浏览器 · 系统」摘要，用于用户侧近期活动展示。
 */
export const summarizeUserAgent = (ua?: string | null): string => {
    const raw = ua?.trim()
    if (!raw) return '未知设备'

    let browser = ''
    if (/Edg(?:A|iOS)?\//i.test(raw)) browser = 'Edge'
    else if (/OPR\/|Opera/i.test(raw)) browser = 'Opera'
    else if (/Firefox\/|FxiOS\//i.test(raw)) browser = 'Firefox'
    else if (/Chromium\//i.test(raw)) browser = 'Chromium'
    else if (/Chrome\/|CriOS\//i.test(raw)) browser = 'Chrome'
    else if (/Safari\//i.test(raw) && !/Chrome\/|CriOS\//i.test(raw)) browser = 'Safari'
    else if (/curl\//i.test(raw)) browser = 'curl'

    let os = ''
    if (/Windows/i.test(raw)) os = 'Windows'
    else if (/iPhone|iPad|iPod/i.test(raw)) os = 'iOS'
    else if (/Android/i.test(raw)) os = 'Android'
    else if (/Mac OS X|Macintosh/i.test(raw)) os = 'macOS'
    else if (/Linux/i.test(raw)) os = 'Linux'

    if (browser && os) return `${browser} · ${os}`
    if (browser) return browser
    if (os) return os

    return raw.length > 28 ? `${raw.slice(0, 28)}…` : raw
}
