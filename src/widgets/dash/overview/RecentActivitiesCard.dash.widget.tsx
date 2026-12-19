import styled from '@emotion/styled'
import type { UserActivityItemResponse } from '@schema/api/user/response.schema'
import { SkeletonBox, SkeletonCircle } from '@ui/Skeleton.ui'
import { formatCompactActivityTime, formatDateTime } from '@utils/formatDateTime'
import { summarizeUserAgent } from '@utils/formatUserAgent'
import ElevateModal from '@widgets/dash/common/ElevateModal.widget'
import DashCard from '@widgets/dash/overview/DashCard.dash.widget'
import RecentActivitiesModal from '@widgets/dash/overview/RecentActivitiesModal.dash.widget'
import { useState } from 'react'
import { FaChevronRight, FaClockRotateLeft, FaGamepad, FaKey, FaLock } from 'react-icons/fa6'

export interface RecentActivitiesCardProps {
    isPrimary: boolean
    loading: boolean
    error: string | null
    items: UserActivityItemResponse[]
    total: number
    onRetry: () => void
}

const RecentActivitiesCard = ({ isPrimary, loading, error, items, total, onRetry }: RecentActivitiesCardProps) => {
    const [historyOpen, setHistoryOpen] = useState(false)
    const [elevateOpen, setElevateOpen] = useState(false)

    return (
        <>
            <CardContainer>
                <CardHeader>
                    <CardTitle>最近活动</CardTitle>
                    {isPrimary && total > 0 && (
                        <ViewAllButton type="button" onClick={() => setHistoryOpen(true)}>
                            <span>查看全部</span>
                            <FaChevronRight />
                        </ViewAllButton>
                    )}
                </CardHeader>

                {!isPrimary ? (
                    <CenterState>
                        <LockBadge>
                            <FaLock />
                        </LockBadge>
                        <StateTitle>受限模式已保护</StateTitle>
                        <StateDesc>登录活动包含 IP 与设备信息，验证主密码后即可查看</StateDesc>
                        <UnlockButton type="button" onClick={() => setElevateOpen(true)}>
                            验证密码解锁
                        </UnlockButton>
                    </CenterState>
                ) : loading ? (
                    <ActivityList>
                        {Array.from({ length: 4 }, (_, idx) => (
                            <SkeletonItem key={idx}>
                                <SkeletonCircle $size="30px" $radius="7px" />
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <SkeletonBox $width="55%" $height="13px" />
                                    <SkeletonBox $width="80%" $height="11px" />
                                </div>
                            </SkeletonItem>
                        ))}
                    </ActivityList>
                ) : error ? (
                    <CenterState>
                        <StateDesc>{error}</StateDesc>
                        <RetryButton type="button" onClick={onRetry}>
                            重新加载
                        </RetryButton>
                    </CenterState>
                ) : items.length === 0 ? (
                    <CenterState>
                        <EmptyIcon>
                            <FaClockRotateLeft />
                        </EmptyIcon>
                        <StateDesc>暂无登录活动记录</StateDesc>
                    </CenterState>
                ) : (
                    <>
                        <ActivityList>
                            {items.map((item) => {
                                const isVerifier = item.method === 'verifier'
                                const compactTime = formatCompactActivityTime(item.timestamp)
                                const fullTime = formatDateTime(item.timestamp)
                                const deviceSummary = summarizeUserAgent(item.user_agent)

                                return (
                                    <ActivityItem key={item.id}>
                                        <MethodIcon $variant={isVerifier ? 'verifier' : 'password'}>
                                            {isVerifier ? <FaGamepad /> : <FaKey />}
                                        </MethodIcon>
                                        <ActivityInfo>
                                            <TopRow>
                                                <TitleWrap>
                                                    <ItemTitle>{isVerifier ? '游戏快捷登录' : '密码登录'}</ItemTitle>
                                                    {isVerifier && item.profile?.player_name && (
                                                        <PlayerTag title={item.profile.player_name}>
                                                            {item.profile.player_name}
                                                        </PlayerTag>
                                                    )}
                                                </TitleWrap>
                                                <ItemTime title={fullTime}>{compactTime}</ItemTime>
                                            </TopRow>
                                            <BottomRow>
                                                <DeviceText title={item.user_agent || '未知设备'}>
                                                    {deviceSummary}
                                                </DeviceText>
                                                {item.ip_address && <IpText>{item.ip_address}</IpText>}
                                            </BottomRow>
                                        </ActivityInfo>
                                    </ActivityItem>
                                )
                            })}
                        </ActivityList>

                        <CardFooter>
                            <span>共 {total} 条登录记录</span>
                            {total > items.length && (
                                <FooterLink type="button" onClick={() => setHistoryOpen(true)}>
                                    查看更多
                                </FooterLink>
                            )}
                        </CardFooter>
                    </>
                )}
            </CardContainer>

            <RecentActivitiesModal open={historyOpen} onClose={() => setHistoryOpen(false)} />
            <ElevateModal open={elevateOpen} onClose={() => setElevateOpen(false)} />
        </>
    )
}

export default RecentActivitiesCard

const CardContainer = styled(DashCard)`
    grid-column: span 1;
    min-height: 400px;
    display: flex;
    flex-direction: column;
`

const CardHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
`

const CardTitle = styled.h2`
    font-size: var(--font-size-xmedium);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`

const ViewAllButton = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: none;
    background: none;
    padding: 4px 6px;
    border-radius: 6px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-font-secondary);
    cursor: pointer;
    transition: all 0.15s ease;

    svg {
        font-size: 10px;
    }

    &:hover {
        background-color: var(--color-card-secondary-bg);
        color: var(--color-primary-700);
    }
`

const CenterState = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 8px;
    padding: 24px 8px;
`

const LockBadge = styled.div`
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(245, 158, 11, 0.12);
    color: #d97706;
    font-size: 16px;
    margin-bottom: 2px;
`

const EmptyIcon = styled.div`
    font-size: 24px;
    color: var(--color-font-secondary);
    opacity: 0.45;
`

const StateTitle = styled.p`
    margin: 0;
    font-size: var(--font-size-small);
    font-weight: 600;
    color: var(--color-font-regular);
`

const StateDesc = styled.p`
    margin: 0;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
    line-height: 1.5;
    max-width: 220px;
`

const UnlockButton = styled.button`
    margin-top: 6px;
    border: none;
    border-radius: 8px;
    padding: 7px 14px;
    background-color: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
        background-color: var(--color-primary-hover);
    }
`

const RetryButton = styled.button`
    margin-top: 4px;
    border: 1px solid var(--color-card-border);
    background-color: var(--color-card-secondary-bg);
    color: var(--color-font-regular);
    border-radius: 6px;
    padding: 5px 12px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
        border-color: var(--color-primary-500);
        color: var(--color-primary-700);
    }
`

const ActivityList = styled.div`
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
`

const SkeletonItem = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
`

const ActivityItem = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    transition: all 0.15s ease;

    &:hover {
        background-color: var(--color-card-bg);
        border-color: var(--color-label-border);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
    }
`

const MethodIcon = styled.div<{ $variant: 'password' | 'verifier' }>`
    width: 30px;
    height: 30px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 13px;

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

const ActivityInfo = styled.div`
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
    flex: 1;
`

const TopRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
`

const TitleWrap = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
`

const ItemTitle = styled.span`
    font-size: 13px;
    font-weight: 600;
    color: var(--color-font-regular);
    white-space: nowrap;
`

const PlayerTag = styled.span`
    font-size: 11px;
    font-weight: 500;
    padding: 1px 6px;
    border-radius: 5px;
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-card-border);
    color: var(--color-font-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 84px;
`

const ItemTime = styled.span`
    font-size: 11px;
    color: var(--color-font-secondary);
    white-space: nowrap;
    flex-shrink: 0;
`

const BottomRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11.5px;
    color: var(--color-font-secondary);
`

const DeviceText = styled.span`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
`

const IpText = styled.span`
    font-family: var(--font-family-monospace);
    font-size: 11px;
    white-space: nowrap;
    flex-shrink: 0;
    opacity: 0.9;
`

const CardFooter = styled.div`
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--color-divider);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const FooterLink = styled.button`
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-primary-700);

    &:hover {
        text-decoration: underline;
    }
`
