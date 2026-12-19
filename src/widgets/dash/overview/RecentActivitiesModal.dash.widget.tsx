import { userGetActivitiesRequest } from '@apis/user.api'
import styled from '@emotion/styled'
import type { UserActivityItemResponse } from '@schema/api/user/response.schema'
import { SkeletonBox, SkeletonCircle } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { formatCompactActivityTime, formatDateTime } from '@utils/formatDateTime'
import { summarizeUserAgent } from '@utils/formatUserAgent'
import { getProfileAvatar } from '@utils/getProfileAvatar'
import ModalWidget from '@widgets/common/Modal.widget'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
    FaArrowRotateRight,
    FaCheck,
    FaChevronLeft,
    FaChevronRight,
    FaClockRotateLeft,
    FaGamepad,
    FaKey,
    FaRegCopy
} from 'react-icons/fa6'

type TimeRangeKey = 'all' | '7d' | '30d'

const PAGE_SIZE = 10
const MAX_OFFSET = 256

const RANGE_OPTIONS: Array<{ key: TimeRangeKey; label: string }> = [
    { key: 'all', label: '全部时间' },
    { key: '7d', label: '近 7 天' },
    { key: '30d', label: '近 30 天' }
]

const resolveFromIso = (range: TimeRangeKey): string | undefined => {
    if (range === 'all') return undefined
    const days = range === '7d' ? 7 : 30
    return new Date(Date.now() - days * 86400 * 1000).toISOString()
}

export interface RecentActivitiesModalProps {
    open: boolean
    onClose: () => void
}

const RecentActivitiesModal = ({ open, onClose }: RecentActivitiesModalProps) => {
    const { showToast } = useToast()
    const [range, setRange] = useState<TimeRangeKey>('all')
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [items, setItems] = useState<UserActivityItemResponse[]>([])
    const [total, setTotal] = useState(0)
    const [copiedId, setCopiedId] = useState<number | null>(null)
    const requestIdRef = useRef(0)
    const mountedRef = useRef(true)
    const copyTimerRef = useRef<number | null>(null)

    useEffect(() => {
        mountedRef.current = true
        return () => {
            mountedRef.current = false
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current)
            }
        }
    }, [])

    const fetchActivities = useCallback(async (targetPage: number, targetRange: TimeRangeKey) => {
        const reqId = ++requestIdRef.current
        setLoading(true)
        setError(null)
        const offset = (targetPage - 1) * PAGE_SIZE

        try {
            const res = await userGetActivitiesRequest({
                offset,
                limit: PAGE_SIZE,
                from: resolveFromIso(targetRange)
            })

            if (!mountedRef.current || reqId !== requestIdRef.current) return

            if (res.success && res.data) {
                setItems(res.data.items)
                setTotal(res.data.total)
            } else {
                setError(res.message || '加载登录活动失败')
            }
        } catch {
            if (!mountedRef.current || reqId !== requestIdRef.current) return
            setError('网络异常，加载登录活动失败')
        } finally {
            if (mountedRef.current && reqId === requestIdRef.current) {
                setLoading(false)
            }
        }
    }, [])

    useEffect(() => {
        if (!open) return
        fetchActivities(page, range)
    }, [open, page, range, fetchActivities])

    useEffect(() => {
        if (!open) {
            requestIdRef.current += 1
            setRange('all')
            setPage(1)
            setError(null)
            setCopiedId(null)
        }
    }, [open])

    const handleSelectRange = (nextRange: TimeRangeKey) => {
        if (nextRange === range) return
        setRange(nextRange)
        setPage(1)
    }

    const handleCopyIp = async (id: number, ip: string) => {
        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error('Clipboard API unavailable')
            }
            await navigator.clipboard.writeText(ip)
            showToast('IP 地址已复制', { type: 'info' })
            setCopiedId(id)
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current)
            }
            copyTimerRef.current = window.setTimeout(() => {
                if (mountedRef.current) {
                    setCopiedId((prev) => (prev === id ? null : prev))
                }
            }, 1500)
        } catch {
            showToast('复制失败，请手动复制', { type: 'error' })
        }
    }

    const maxPage = Math.max(1, Math.min(Math.ceil(total / PAGE_SIZE), Math.floor(MAX_OFFSET / PAGE_SIZE) + 1))
    const hasPrev = page > 1
    const hasNext = page < maxPage && page * PAGE_SIZE <= MAX_OFFSET

    return (
        <ModalWidget
            open={open}
            title="全部登录活动"
            description="展示当前账号近期的网页密码登录与游戏端快捷登录记录（最多可翻阅最近 260 条）。"
            wide
            hideActions
            onConfirm={onClose}
            onCancel={onClose}
        >
            <Toolbar>
                <RangeTabs role="tablist" aria-label="时间范围筛选">
                    {RANGE_OPTIONS.map((opt) => (
                        <RangeTab
                            key={opt.key}
                            type="button"
                            role="tab"
                            aria-selected={range === opt.key}
                            $active={range === opt.key}
                            onClick={() => handleSelectRange(opt.key)}
                            disabled={loading}
                        >
                            {opt.label}
                        </RangeTab>
                    ))}
                </RangeTabs>

                <ToolbarRight>
                    {!loading && !error && <TotalCount>共 {total} 条</TotalCount>}
                    <RefreshButton
                        type="button"
                        onClick={() => fetchActivities(page, range)}
                        disabled={loading}
                        title="刷新列表"
                    >
                        <FaArrowRotateRight className={loading ? 'spinning' : ''} />
                    </RefreshButton>
                </ToolbarRight>
            </Toolbar>

            <ListContainer>
                {loading ? (
                    Array.from({ length: 5 }, (_, idx) => (
                        <SkeletonRow key={idx}>
                            <SkeletonCircle $size="36px" $radius="8px" />
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <SkeletonBox $width="45%" $height="14px" />
                                <SkeletonBox $width="72%" $height="12px" />
                            </div>
                        </SkeletonRow>
                    ))
                ) : error ? (
                    <StateBox>
                        <p>{error}</p>
                        <RetryButton type="button" onClick={() => fetchActivities(page, range)}>
                            重试
                        </RetryButton>
                    </StateBox>
                ) : items.length === 0 ? (
                    <StateBox>
                        <EmptyIcon>
                            <FaClockRotateLeft />
                        </EmptyIcon>
                        <p>该时间范围内暂无登录记录</p>
                    </StateBox>
                ) : (
                    items.map((item) => {
                        const isVerifier = item.method === 'verifier'
                        const deviceSummary = summarizeUserAgent(item.user_agent)
                        const fullTime = formatDateTime(item.timestamp)
                        const compactTime = formatCompactActivityTime(item.timestamp)
                        const playerName = item.profile?.player_name

                        return (
                            <ActivityRow key={item.id}>
                                <MethodBadge $variant={isVerifier ? 'verifier' : 'password'}>
                                    {isVerifier ? <FaGamepad /> : <FaKey />}
                                </MethodBadge>

                                <ActivityBody>
                                    <ActivityTop>
                                        <TitleCluster>
                                            <MethodTitle>{isVerifier ? '游戏快捷登录' : '密码登录'}</MethodTitle>
                                            {isVerifier && item.profile && (
                                                <PlayerChip title={item.profile.player_uuid || undefined}>
                                                    {playerName && (
                                                        <img src={getProfileAvatar(playerName)} alt={playerName} />
                                                    )}
                                                    <span>{playerName || '已移除角色'}</span>
                                                </PlayerChip>
                                            )}
                                        </TitleCluster>
                                        <TimeText title={fullTime}>{compactTime}</TimeText>
                                    </ActivityTop>

                                    <ActivityMeta>
                                        <MetaItem title={item.user_agent || '未知设备'}>{deviceSummary}</MetaItem>
                                        <MetaDot>·</MetaDot>
                                        {item.ip_address ? (
                                            <IpCopyButton
                                                type="button"
                                                onClick={() => handleCopyIp(item.id, item.ip_address!)}
                                                title="点击复制 IP 地址"
                                            >
                                                <span>{item.ip_address}</span>
                                                {copiedId === item.id ? (
                                                    <FaCheck className="copied" />
                                                ) : (
                                                    <FaRegCopy className="copy-icon" />
                                                )}
                                            </IpCopyButton>
                                        ) : (
                                            <MetaItem>未知 IP</MetaItem>
                                        )}
                                        <MetaDot>·</MetaDot>
                                        <MetaTimeFull>{fullTime}</MetaTimeFull>
                                    </ActivityMeta>
                                </ActivityBody>
                            </ActivityRow>
                        )
                    })
                )}
            </ListContainer>

            {total > PAGE_SIZE && (
                <PaginationBar>
                    <PageButton
                        type="button"
                        disabled={!hasPrev || loading}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                        <FaChevronLeft />
                        <span>上一页</span>
                    </PageButton>
                    <PageIndicator>
                        第 {page} / {maxPage} 页
                    </PageIndicator>
                    <PageButton type="button" disabled={!hasNext || loading} onClick={() => setPage((p) => p + 1)}>
                        <span>下一页</span>
                        <FaChevronRight />
                    </PageButton>
                </PaginationBar>
            )}
        </ModalWidget>
    )
}

export default RecentActivitiesModal

const Toolbar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;
`

const RangeTabs = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
`

const RangeTab = styled.button<{ $active: boolean }>`
    border: none;
    border-radius: 6px;
    padding: 5px 10px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    background-color: ${({ $active }) => ($active ? 'var(--color-card-bg)' : 'transparent')};
    color: ${({ $active }) => ($active ? 'var(--color-primary-700)' : 'var(--color-font-secondary)')};
    box-shadow: ${({ $active }) => ($active ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none')};

    &:hover:not(:disabled) {
        color: var(--color-font-regular);
    }

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`

const ToolbarRight = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`

const TotalCount = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const RefreshButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid var(--color-card-border);
    background-color: var(--color-card-secondary-bg);
    color: var(--color-font-secondary);
    cursor: pointer;
    font-size: 12px;
    transition: all 0.15s ease;

    &:hover:not(:disabled) {
        background-color: var(--color-card-bg);
        color: var(--color-font-regular);
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .spinning {
        animation: spin 0.9s linear infinite;
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }
`

const ListContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 220px;
`

const SkeletonRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
`

const StateBox = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 48px 16px;
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);

    p {
        margin: 0;
    }
`

const EmptyIcon = styled.div`
    font-size: 26px;
    opacity: 0.45;
`

const RetryButton = styled.button`
    border: 1px solid var(--color-card-border);
    background-color: var(--color-card-secondary-bg);
    color: var(--color-font-regular);
    border-radius: 6px;
    padding: 6px 14px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
        border-color: var(--color-primary-500);
        color: var(--color-primary-700);
    }
`

const ActivityRow = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    transition: all 0.15s ease;

    &:hover {
        background-color: var(--color-card-bg);
        border-color: var(--color-label-border);
    }
`

const MethodBadge = styled.div<{ $variant: 'password' | 'verifier' }>`
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 14px;

    ${({ $variant }) =>
        $variant === 'verifier'
            ? `
        background-color: rgba(16, 185, 129, 0.12);
        color: #059669;
    `
            : `
        background-color: var(--color-primary-light);
        color: var(--color-primary-700);
    `}
`

const ActivityBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
    flex: 1;
`

const ActivityTop = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
`

const TitleCluster = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
`

const MethodTitle = styled.span`
    font-size: var(--font-size-small);
    font-weight: 600;
    color: var(--color-font-regular);
`

const PlayerChip = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 1px 7px 1px 4px;
    border-radius: 6px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-font-regular);
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-card-border);
    max-width: 160px;

    img {
        width: 16px;
        height: 16px;
        border-radius: 3px;
        object-fit: cover;
        flex-shrink: 0;
    }

    span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

const TimeText = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
    white-space: nowrap;
    flex-shrink: 0;
`

const ActivityMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const MetaItem = styled.span`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 220px;
`

const MetaDot = styled.span`
    opacity: 0.5;
`

const MetaTimeFull = styled.span`
    font-family: var(--font-family-monospace);
    font-size: 11px;
    opacity: 0.85;
`

const IpCopyButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
    font-family: var(--font-family-monospace);
    font-size: 11.5px;
    color: var(--color-font-secondary);
    transition: color 0.15s ease;

    &:hover {
        color: var(--color-primary-700);
    }

    .copy-icon {
        font-size: 10px;
        opacity: 0.65;
    }

    .copied {
        font-size: 10px;
        color: #16a34a;
    }
`

const PaginationBar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--color-divider);
`

const PageButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--color-card-border);
    background-color: var(--color-card-secondary-bg);
    color: var(--color-font-regular);
    border-radius: 6px;
    padding: 5px 10px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover:not(:disabled) {
        background-color: var(--color-card-bg);
        border-color: var(--color-label-border);
    }

    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
`

const PageIndicator = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`
