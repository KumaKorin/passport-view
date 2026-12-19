import styled from '@emotion/styled'
import { type ProfileRole, type ProfileStatus, profileTextMap } from '@maps/profile.text.map'
import type { UserActivityItemResponse } from '@schema/api/user/response.schema'
import MarkdownText from '@ui/MarkdownText.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { formatDateTime } from '@utils/formatDateTime'
import DashCard from '@widgets/dash/overview/DashCard.dash.widget'
import RecentActivitiesCard from '@widgets/dash/overview/RecentActivitiesCard.dash.widget'
import { motion } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import { FaCalendarCheck, FaCheck, FaEye, FaEyeSlash, FaRegCopy } from 'react-icons/fa6'
import { HiShieldCheck } from 'react-icons/hi2'
import { MdPeopleAlt } from 'react-icons/md'
import { PiPlugsFill } from 'react-icons/pi'

interface ProfileType {
    name: string
    uuid: string
    status: ProfileStatus
    role: ProfileRole
    is_primary: boolean
    avatar_url: string
    created_at: number
}

export interface OverviewFeatureProps {
    announcement?: string
    appCount: number | null
    profile: {
        healthStatus: 'normal' | 'warning' | 'critical'
        profiles: Array<ProfileType>
    }
    account: {
        passportUID: string
        email: string
        createdAt: Date | string
        twoStepVerificationEnabled: boolean
    }
    session: {
        isPrimary: boolean
        lastLogin: Date | string
        globalRole: ProfileRole
    }
}

const classNameColorMap = {
    normal: 'green',
    warning: 'red',
    critical: 'red',
    suspended: 'red',
    banned: 'red'
}

const healthStatusTextMap = {
    normal: '正常',
    warning: '警告',
    critical: '异常'
}

const MaskedDots = () => (
    <MaskedDotsContainer aria-label="已隐藏" title="已隐藏">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
    </MaskedDotsContainer>
)

export interface OverviewActivitiesProps {
    loading: boolean
    error: string | null
    items: UserActivityItemResponse[]
    total: number
    onRetry: () => void
}

const revealTransition = (delay: number) => ({
    duration: 0.24,
    delay,
    ease: [0.22, 1, 0.36, 1] as const
})

const OverviewSkeleton = () => (
    <Wrapper>
        <Container>
            {[0, 1, 2, 3].map((idx) => (
                <div key={idx} style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent style={{ width: '100%', padding: '6px 0' }}>
                            <SkeletonCircle $size="48px" $radius="12px" />
                            <div className="description" style={{ gap: '8px', flex: 1 }}>
                                <SkeletonText $width="64px" $height="14px" />
                                <SkeletonText $width="88px" $height="22px" />
                            </div>
                        </StateCardContent>
                    </StatCard>
                </div>
            ))}
            <div style={{ gridColumn: 'span 2', display: 'flex' }}>
                <ProfilePreviewCard title="我的身份">
                    <ProfileItemsList>
                        {[0, 1, 2, 3].map((idx) => (
                            <ProfileRowItem key={idx}>
                                <ProfileItemLeft>
                                    <SkeletonCircle $size="32px" $radius="6px" />
                                    <SkeletonText $width="110px" $height="15px" />
                                    <SkeletonBox $width="58px" $height="22px" $radius="6px" />
                                </ProfileItemLeft>
                                <ProfileItemRight>
                                    <SkeletonBox $width="56px" $height="22px" $radius="6px" />
                                    <SkeletonBox $width="52px" $height="22px" $radius="6px" />
                                </ProfileItemRight>
                            </ProfileRowItem>
                        ))}
                    </ProfileItemsList>
                </ProfilePreviewCard>
            </div>
            <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                <RecentActivitiesCard isPrimary loading error={null} items={[]} total={0} onRetry={() => {}} />
            </div>
            <div style={{ gridColumn: 'span 1', alignSelf: 'start' }}>
                <AccountInfoCard title="账户信息">
                    <PrimaryProfileCard>
                        <div className="profile" style={{ flex: 1 }}>
                            <SkeletonCircle $size="36px" $radius="8px" />
                            <SkeletonText $width="100px" $height="16px" />
                        </div>
                        <SkeletonBox $width="58px" $height="22px" $radius="6px" />
                    </PrimaryProfileCard>
                    <AccountInfoContent>
                        {[0, 1, 2, 3].map((idx) => (
                            <AccountInfoItems key={idx}>
                                <SkeletonText $width="72px" $height="12px" style={{ marginBottom: '8px' }} />
                                <SkeletonText $width={idx < 2 ? '82%' : '56%'} $height="16px" />
                            </AccountInfoItems>
                        ))}
                        <Splitter />
                    </AccountInfoContent>
                    <TwoStepInfo>
                        <SkeletonText $width="56px" $height="14px" />
                        <SkeletonBox $width="72px" $height="22px" $radius="6px" />
                    </TwoStepInfo>
                </AccountInfoCard>
            </div>
        </Container>
    </Wrapper>
)

const OverviewFeature = ({
    props,
    loading = false,
    activities
}: {
    props: OverviewFeatureProps
    loading?: boolean
    activities: OverviewActivitiesProps
}) => {
    const { showToast } = useToast()
    const primaryProfile = props.profile.profiles.find((profile) => profile.is_primary)
    const displayCardProfile = primaryProfile ?? (!props.session.isPrimary ? props.profile.profiles[0] : undefined)
    const fallbackAvatar = 'https://i1.mcobj.com/imgb/u1/20260518_6a0ac80501a8f.png'
    const displayCardAvatar = displayCardProfile?.avatar_url?.trim() ? displayCardProfile.avatar_url : fallbackAvatar

    const [showUid, setShowUid] = useState(false)
    const [showEmail, setShowEmail] = useState(false)
    const [copiedField, setCopiedField] = useState<string | null>(null)
    const timerRef = useRef<number | null>(null)

    const handleCopyAccountField = useCallback(
        (field: 'uid' | 'email', value: string, label: string) => {
            navigator.clipboard.writeText(value)
            showToast(`${label} 已复制`, { type: 'info' })
            setCopiedField(field)
            if (timerRef.current !== null) window.clearTimeout(timerRef.current)
            timerRef.current = window.setTimeout(() => setCopiedField(null), 1600)
        },
        [showToast]
    )

    const formatDate = (val: Date | string | undefined) => formatDateTime(val)

    const joinedDays = (() => {
        const raw = props.account.createdAt
        if (!raw || raw === '-') return null
        const d = raw instanceof Date ? raw : new Date(raw)
        if (Number.isNaN(d.getTime())) return null
        return Math.max(1, Math.floor((Date.now() - d.getTime()) / 86400000) + 1)
    })()

    if (loading) {
        return <OverviewSkeleton />
    }

    return (
        <Wrapper>
            <Container>
                {props.announcement && (
                    <motion.div
                        style={{ gridColumn: '1 / -1' }}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={revealTransition(0)}
                    >
                        <AnnounceCard title="站内公告">
                            <AnnouncementBody>
                                <MarkdownText content={props.announcement} />
                            </AnnouncementBody>
                        </AnnounceCard>
                    </motion.div>
                )}
                <motion.div
                    style={{ gridColumn: 'span 1', display: 'flex' }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.02)}
                >
                    <StatCard>
                        <StateCardContent>
                            <HiShieldCheck />
                            <div className="description">
                                <h4>身份健康</h4>
                                <p className={classNameColorMap[props.profile.healthStatus]}>
                                    {healthStatusTextMap[props.profile.healthStatus]}
                                </p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 1', display: 'flex' }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.05)}
                >
                    <StatCard>
                        <StateCardContent>
                            <MdPeopleAlt />
                            <div className="description">
                                <h4>拥有身份</h4>
                                <p>{props.profile.profiles.length} 个</p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 1', display: 'flex' }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.08)}
                >
                    <StatCard>
                        <StateCardContent>
                            <FaCalendarCheck />
                            <div className="description">
                                <h4>已加入</h4>
                                <p>{joinedDays !== null ? `${joinedDays} 天` : '-'}</p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 1', display: 'flex' }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.11)}
                >
                    <StatCard>
                        <StateCardContent>
                            <PiPlugsFill />
                            <div className="description">
                                <h4>拥有 App</h4>
                                <p>{props.appCount !== null ? `${props.appCount} 个` : '-'}</p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 2', display: 'flex' }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.14)}
                >
                    <ProfilePreviewCard title="我的身份">
                        {props.profile.profiles.length === 0 ? (
                            <EmptyProfiles>暂无绑定身份</EmptyProfiles>
                        ) : (
                            <ProfileItemsList>
                                {props.profile.profiles.map((profile) => (
                                    <ProfileRowItem key={profile.uuid}>
                                        <ProfileItemLeft>
                                            <ProfileAvatar src={profile.avatar_url} alt={profile.name} />
                                            <ProfileName title={profile.name}>{profile.name}</ProfileName>
                                            <IdentityTag className={profile.is_primary ? 'primary' : 'secondary'}>
                                                {profile.is_primary ? '主要身份' : '次要身份'}
                                            </IdentityTag>
                                        </ProfileItemLeft>

                                        <ProfileItemRight>
                                            <RoleTag>{profileTextMap.role[profile.role]}</RoleTag>
                                            <StatusBadge className={profile.status}>
                                                <span className="dot" />
                                                <span>{profileTextMap.status[profile.status]}</span>
                                            </StatusBadge>
                                        </ProfileItemRight>
                                    </ProfileRowItem>
                                ))}
                            </ProfileItemsList>
                        )}
                    </ProfilePreviewCard>
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 1', display: 'flex' }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.17)}
                >
                    <RecentActivitiesCard
                        isPrimary={props.session.isPrimary}
                        loading={activities.loading}
                        error={activities.error}
                        items={activities.items}
                        total={activities.total}
                        onRetry={activities.onRetry}
                    />
                </motion.div>
                <motion.div
                    style={{ gridColumn: 'span 1', alignSelf: 'start' }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={revealTransition(0.2)}
                >
                    <AccountInfoCard title="账户信息">
                        <PrimaryProfileCard>
                            <div className="profile">
                                <img src={displayCardAvatar} alt="Profile Image" />
                                <span className="profile-name">{displayCardProfile?.name || '未设置主要身份'}</span>
                            </div>
                            {displayCardProfile ? (
                                displayCardProfile.is_primary ? (
                                    <PrimaryBadge>主要身份</PrimaryBadge>
                                ) : (
                                    <SecondaryBadge>次要身份</SecondaryBadge>
                                )
                            ) : null}
                        </PrimaryProfileCard>
                        <AccountInfoContent>
                            <AccountInfoItems>
                                <h4>Passport UID</h4>
                                <MaskedRow>
                                    {showUid ? (
                                        <span className="value-text">{props.account.passportUID}</span>
                                    ) : (
                                        <MaskedDots />
                                    )}
                                    <ActionBtnGroup>
                                        <IconButton
                                            type="button"
                                            onClick={() => setShowUid((prev) => !prev)}
                                            title={showUid ? '隐藏 Passport UID' : '显示 Passport UID'}
                                        >
                                            {showUid ? <FaEyeSlash /> : <FaEye />}
                                        </IconButton>
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                handleCopyAccountField('uid', props.account.passportUID, 'Passport UID')
                                            }
                                            title="复制 Passport UID"
                                            className={copiedField === 'uid' ? 'copied' : ''}
                                        >
                                            {copiedField === 'uid' ? <FaCheck className="check" /> : <FaRegCopy />}
                                        </IconButton>
                                    </ActionBtnGroup>
                                </MaskedRow>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>绑定邮箱</h4>
                                <MaskedRow>
                                    {showEmail ? (
                                        <span className="value-text">{props.account.email}</span>
                                    ) : (
                                        <MaskedDots />
                                    )}
                                    <ActionBtnGroup>
                                        <IconButton
                                            type="button"
                                            onClick={() => setShowEmail((prev) => !prev)}
                                            title={showEmail ? '隐藏邮箱' : '显示邮箱'}
                                        >
                                            {showEmail ? <FaEyeSlash /> : <FaEye />}
                                        </IconButton>
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                handleCopyAccountField('email', props.account.email, '绑定邮箱')
                                            }
                                            title="复制邮箱"
                                            className={copiedField === 'email' ? 'copied' : ''}
                                        >
                                            {copiedField === 'email' ? <FaCheck className="check" /> : <FaRegCopy />}
                                        </IconButton>
                                    </ActionBtnGroup>
                                </MaskedRow>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>注册日期</h4>
                                <p>{formatDate(props.account.createdAt)}</p>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>全局角色</h4>
                                <RoleDisplay>{profileTextMap.role[props.session.globalRole]}</RoleDisplay>
                            </AccountInfoItems>
                            <Splitter />
                        </AccountInfoContent>
                        <TwoStepInfo>
                            <p>二步验证</p>
                            <TwoStepBadge>功能未完成</TwoStepBadge>
                        </TwoStepInfo>
                    </AccountInfoCard>
                </motion.div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <ComingSoon>—— {__BUILD_VERSION__ ? `构建: ${__BUILD_VERSION__}` : '构建: 未知'} ——</ComingSoon>
                </div>
            </Container>
        </Wrapper>
    )
}

export default OverviewFeature

// ============================================================
// Styled Components
// ============================================================

const MaskedDotsContainer = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 4.5px;
    vertical-align: middle;
    padding: 3px 0;
    user-select: none;

    .dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background-color: var(--color-font-secondary);
        opacity: 0.65;
        flex-shrink: 0;
    }
`

const TwoStepInfo = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding-top: 2px;

    p {
        margin: 0;
        font-size: var(--font-size-small);
        color: var(--color-font-regular);
        font-weight: 500;
    }
`

const TwoStepBadge = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    padding: 2px 8px;
    border-radius: 6px;
    line-height: 1.3;
`

const PrimaryBadge = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-primary-700);
    background-color: var(--color-primary-light);
    border: 1px solid var(--color-primary-200);
    padding: 2px 8px;
    border-radius: 6px;
    line-height: 1.4;
    white-space: nowrap;
    flex-shrink: 0;
`

const SecondaryBadge = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    color: var(--color-font-secondary);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-card-border);
    padding: 2px 8px;
    border-radius: 6px;
    line-height: 1.4;
    white-space: nowrap;
    flex-shrink: 0;
`

const RoleDisplay = styled.p`
    margin: 0;
    font-size: var(--font-size-small);
    font-weight: 600;
    color: var(--color-font-black);
`

const PrimaryProfileCard = styled.div`
    margin: 4px 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    padding: 12px 14px;
    border-radius: 10px;
    transition: all 0.2s ease;

    .profile {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;

        img {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            object-fit: cover;
            flex-shrink: 0;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .profile-name {
            font-size: 15px;
            font-weight: 600;
            color: var(--color-font-black);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 14px 0;
`

const AccountInfoItems = styled.div`
    display: flex;
    flex-direction: column;
    margin-bottom: 14px;

    h4 {
        margin: 0 0 5px 0;
        font-size: var(--font-size-xsmall);
        font-weight: 500;
        color: var(--color-font-secondary);
        letter-spacing: 0.2px;
    }

    p {
        margin: 0;
        font-size: var(--font-size-small);
        font-weight: 500;
        color: var(--color-font-black);
        line-height: 1.4;
    }
`

const MaskedRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 26px;
    gap: 8px;

    .value-text {
        font-size: var(--font-size-small);
        font-weight: 500;
        color: var(--color-font-black);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &.monospace {
            font-family: var(--font-family-monospace);
            font-size: 13px;
        }
    }
`

const ActionBtnGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
`

const IconButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: 1px solid transparent;
    border-radius: 6px;
    padding: 4px 6px;
    cursor: pointer;
    color: var(--color-font-secondary);
    font-size: 13px;
    transition: all 0.15s ease;

    &:hover {
        background-color: var(--color-card-secondary-bg);
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
    }

    &.copied {
        color: #16a34a;
    }

    .check {
        color: #16a34a;
    }
`

const AccountInfoCard = styled(DashCard)`
    grid-column: span 1;
    align-self: start;
    width: 100%;
`

const AccountInfoContent = styled.div`
    padding: 16px 0px;
`

const ComingSoon = styled.div`
    grid-column: 1 / -1;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    color: var(--color-font-secondary);
`

const ProfilePreviewCard = styled(DashCard)`
    grid-column: span 2;
    min-height: 400px;
    display: flex;
`

const ProfileItemsList = styled.div`
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    background-color: var(--color-card-bg);
`

const EmptyProfiles = styled.div`
    padding: 40px 0;
    text-align: center;
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
`

const ProfileRowItem = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 14px;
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

const ProfileItemLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
`

const ProfileAvatar = styled.img`
    width: 32px;
    height: 32px;
    border-radius: 6px;
    flex-shrink: 0;
    object-fit: cover;
`

const ProfileName = styled.span`
    font-size: var(--font-size-small);
    font-weight: 600;
    color: var(--color-font-regular);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const IdentityTag = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 6px;
    line-height: 1.4;
    white-space: nowrap;
    flex-shrink: 0;

    &.primary {
        background-color: var(--color-primary-light);
        color: var(--color-primary-700);
        border: 1px solid var(--color-primary-200);
    }

    &.secondary {
        background-color: var(--color-label-bg);
        color: var(--color-font-secondary);
        border: 1px solid var(--color-card-border);
    }
`

const ProfileItemRight = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
`

const StatusBadge = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    line-height: 1.4;
    white-space: nowrap;

    .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    &.active,
    &.normal {
        background-color: rgba(34, 197, 94, 0.12);
        color: #16a34a;
        .dot {
            background-color: #16a34a;
        }
    }

    &.inactive {
        background-color: var(--color-label-bg);
        color: var(--color-font-secondary);
        .dot {
            background-color: var(--color-l-base-400);
        }
    }

    &.suspended,
    &.warning {
        background-color: rgba(245, 158, 11, 0.12);
        color: #d97706;
        .dot {
            background-color: #d97706;
        }
    }

    &.banned,
    &.critical {
        background-color: rgba(239, 68, 68, 0.12);
        color: #dc2626;
        .dot {
            background-color: #dc2626;
        }
    }
`

const RoleTag = styled.span`
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    line-height: 1.4;
    color: var(--color-font-secondary);
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-card-border);
    white-space: nowrap;
`

const StateCardContent = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;

    svg {
        color: var(--color-font-regular);
        font-size: 52px;
        min-width: 0;
    }

    .description {
        margin-left: 16px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;

        h4,
        p {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        h4 {
            margin: 0;
            font-size: var(--font-size-regular);
            font-weight: var(--font-weight-regular);
            color: var(--color-font-secondary);
        }

        p {
            margin: 0;
            color: var(--color-font-regular);
            font-size: var(--font-size-xmedium);
            font-weight: var(--font-weight-bold);

            &.red {
                color: var(--color-danger);
            }

            &.green {
                color: var(--color-success);
            }
        }
    }
`

const StatCard = styled(DashCard)`
    grid-column: span 1;

    min-width: 0;
    overflow: hidden;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    align-items: center;
`

const AnnounceCard = styled(DashCard)`
    width: 100%;
    grid-column: 1 / -1 !important;
`

const AnnouncementBody = styled.div`
    margin-top: 12px;
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    width: 100%;
`

const Container = styled.div`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 32px;

    margin: 32px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`
