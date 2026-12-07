import styled from '@emotion/styled'
import { buildRevokeKey, useAuthorizationsAPI } from '@features/dash/authorizations/useAuthorizationsAPI'
import { normalizeProfileRole, profileTextMap } from '@maps/profile.text.map'
import type { AuthorizedAppItem } from '@schema/api/user/response.schema'
import { Button } from '@ui/Button.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import { formatDateTime } from '@utils/formatDateTime'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import ModalWidget from '@widgets/common/Modal.widget'
import AccessDeniedWidget from '@widgets/dash/common/AccessDenied.dash.widget'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { FaArrowLeft, FaArrowUpRightFromSquare, FaShieldHalved, FaUser } from 'react-icons/fa6'
import { PiPlugsFill } from 'react-icons/pi'
import { useNavigate } from 'react-router'

interface PendingRevokeTarget {
    subjectType: 'user' | 'profile'
    subjectId: string
    subjectLabel: string
    app: AuthorizedAppItem
}

const formatAuthorizedTime = (value: Date | string) => formatDateTime(value)

const AuthorizationsSkeleton = () => (
    <SettingContainer>
        <GroupHeaderSkeleton>
            <SkeletonCircle $size="36px" $radius="8px" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                <SkeletonText $width="140px" $height="15px" />
                <SkeletonText $width="96px" $height="12px" />
            </div>
        </GroupHeaderSkeleton>
        {[0, 1].map((idx) => (
            <SkeletonCardRow key={idx}>
                <SkeletonCircle $size="38px" $radius="8px" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <SkeletonText $width="130px" $height="15px" />
                    <SkeletonText $width="210px" $height="12px" />
                </div>
                <SkeletonBox $width="92px" $height="30px" $radius="8px" />
            </SkeletonCardRow>
        ))}
    </SettingContainer>
)

const AuthorizationsFeature = () => {
    const navigate = useNavigate()
    const { loading, isPrimary, userSubject, profileSubjects, error, revokingKey, revokeApp } = useAuthorizationsAPI()
    const [pendingRevoke, setPendingRevoke] = useState<PendingRevokeTarget | null>(null)

    if (isPrimary === false) return <AccessDeniedWidget />

    const handleConfirmRevoke = async () => {
        if (!pendingRevoke || revokingKey) return
        const ok = await revokeApp({
            app_id: pendingRevoke.app.id,
            subject_type: pendingRevoke.subjectType,
            subject_id: pendingRevoke.subjectId
        })
        if (ok) {
            setPendingRevoke(null)
        }
    }

    const renderAppItem = (
        app: AuthorizedAppItem,
        subjectType: 'user' | 'profile',
        subjectId: string,
        subjectLabel: string
    ) => {
        const key = buildRevokeKey(subjectType, subjectId, app.id)
        const isRevoking = revokingKey === key

        return (
            <motion.div
                key={key}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
                <SettingItem>
                    <div className="setting-info">
                        <div className="setting-icon">
                            {app.app_icon ? <img src={app.app_icon} alt={app.name} /> : <PiPlugsFill />}
                        </div>
                        <div className="setting-name">
                            <div className="title-line">
                                <h2>{app.name}</h2>
                                {app.app_url && (
                                    <AppLink
                                        href={app.app_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`访问 ${app.app_url}`}
                                    >
                                        <FaArrowUpRightFromSquare />
                                    </AppLink>
                                )}
                            </div>
                            <p className="desc">{app.description || '暂无应用描述'}</p>
                            <span className="meta">授权于 {formatAuthorizedTime(app.authorized_at)}</span>
                        </div>
                    </div>
                    <StyledBtn
                        variant="dangerGhost"
                        disabled={!!revokingKey}
                        onClick={() =>
                            setPendingRevoke({
                                subjectType,
                                subjectId,
                                subjectLabel,
                                app
                            })
                        }
                    >
                        {isRevoking ? '撤销中...' : '撤销授权'}
                    </StyledBtn>
                </SettingItem>
            </motion.div>
        )
    }

    return (
        <Wrapper>
            <Container>
                <SoftReveal>
                    <BackLink type="button" onClick={() => navigate('/dashboard/user-settings')}>
                        <FaArrowLeft />
                        <span>返回账号设置</span>
                    </BackLink>

                    <Title>已授权应用</Title>
                    <SubTitle>查看并管理已授权访问您账号与身份的第三方应用</SubTitle>
                    {error ? <StatusText className="error">{error}</StatusText> : null}

                    {loading ? (
                        <AuthorizationsSkeleton />
                    ) : (
                        <SettingContainer>
                            <SectionLabel>
                                <FaShieldHalved />
                                <span>账号级别授权 (User)</span>
                            </SectionLabel>

                            {userSubject ? (
                                <SubjectGroupCard>
                                    <SubjectHeader>
                                        <SubjectHeaderLeft>
                                            <SubjectIconBox>
                                                <FaUser />
                                            </SubjectIconBox>
                                            <div>
                                                <SubjectNameRow>
                                                    <h3>{userSubject.user.username}</h3>
                                                    <Badge className="primary">Passport 主账号</Badge>
                                                    <Badge>
                                                        {
                                                            profileTextMap.role[
                                                                normalizeProfileRole(userSubject.user.global_role)
                                                            ]
                                                        }
                                                    </Badge>
                                                </SubjectNameRow>
                                                <SubjectMeta>
                                                    可访问账号级信息的应用 · 共 {userSubject.authorized_apps.length} 个
                                                </SubjectMeta>
                                            </div>
                                        </SubjectHeaderLeft>
                                    </SubjectHeader>

                                    {userSubject.authorized_apps.length > 0 ? (
                                        <AppList>
                                            <AnimatePresence initial={false}>
                                                {userSubject.authorized_apps.map((app) =>
                                                    renderAppItem(
                                                        app,
                                                        'user',
                                                        userSubject.subject_id,
                                                        `账号「${userSubject.user.username}」`
                                                    )
                                                )}
                                            </AnimatePresence>
                                        </AppList>
                                    ) : (
                                        <EmptyCard>当前主账号暂未授权任何账号级应用</EmptyCard>
                                    )}
                                </SubjectGroupCard>
                            ) : (
                                <EmptyCard>暂无账号级授权信息</EmptyCard>
                            )}

                            <SectionLabel>
                                <FaUser />
                                <span>身份级别授权 (Profile)</span>
                            </SectionLabel>

                            {profileSubjects.length > 0 ? (
                                profileSubjects.map((group) => {
                                    const playerName = group.profile.player_name || '未绑定玩家'
                                    const avatarUrl = group.profile.player_name
                                        ? getProfileAvatar(group.profile.player_name)
                                        : DEFAULT_AVATAR_URL
                                    const roleLabel =
                                        profileTextMap.role[normalizeProfileRole(group.profile.player_role)]

                                    return (
                                        <SubjectGroupCard key={group.subject_id}>
                                            <SubjectHeader>
                                                <SubjectHeaderLeft>
                                                    <ProfileAvatar src={avatarUrl} alt={playerName} />
                                                    <div>
                                                        <SubjectNameRow>
                                                            <h3>{playerName}</h3>
                                                            {group.profile.is_primary && (
                                                                <Badge className="primary">主要身份</Badge>
                                                            )}
                                                            <Badge>{roleLabel}</Badge>
                                                        </SubjectNameRow>
                                                        <SubjectMeta>
                                                            已授权 {group.authorized_apps.length} 个应用
                                                        </SubjectMeta>
                                                    </div>
                                                </SubjectHeaderLeft>
                                            </SubjectHeader>

                                            {group.authorized_apps.length > 0 ? (
                                                <AppList>
                                                    <AnimatePresence initial={false}>
                                                        {group.authorized_apps.map((app) =>
                                                            renderAppItem(
                                                                app,
                                                                'profile',
                                                                group.subject_id,
                                                                `身份「${playerName}」`
                                                            )
                                                        )}
                                                    </AnimatePresence>
                                                </AppList>
                                            ) : (
                                                <EmptyCard>该身份暂未授权任何应用</EmptyCard>
                                            )}
                                        </SubjectGroupCard>
                                    )
                                })
                            ) : (
                                <EmptyCard>暂无已绑定的游戏身份</EmptyCard>
                            )}
                        </SettingContainer>
                    )}
                </SoftReveal>
            </Container>

            <ModalWidget
                open={pendingRevoke !== null}
                title="撤销应用授权"
                description={
                    pendingRevoke
                        ? `确认撤销「${pendingRevoke.app.name}」对 ${pendingRevoke.subjectLabel} 的授权？撤销后该应用的访问凭证将立即失效（已生成的 Pairwise 匿名标识会保留）。`
                        : ''
                }
                confirmText={revokingKey ? '撤销中...' : '确认撤销'}
                cancelText="取消"
                danger
                confirmDisabled={!!revokingKey}
                closeOnOverlayClick={!revokingKey}
                onConfirm={handleConfirmRevoke}
                onCancel={() => !revokingKey && setPendingRevoke(null)}
            />
        </Wrapper>
    )
}

export default AuthorizationsFeature

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 648px;
    width: 100%;
    margin: 32px auto;
    user-select: none;
    box-sizing: border-box;
`

const Container = styled.div`
    width: auto;
    padding: 24px;
`

const BackLink = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    padding: 0;
    margin-bottom: 16px;
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
    cursor: pointer;
    transition: color 0.15s ease;

    &:hover {
        color: var(--color-font-emphasis);
    }

    svg {
        width: 13px;
        height: 13px;
    }
`

const Title = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`

const SubTitle = styled.h3`
    font-size: var(--font-size-medium);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-secondary);
    margin-top: 12px;
`

const StatusText = styled.p`
    margin-top: 12px;
    margin-bottom: 0;
    font-size: var(--font-size-small);

    &.error {
        color: var(--color-danger);
    }
`

const SettingContainer = styled.div`
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 12px;
`

const SectionLabel = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-secondary);
    margin-top: 20px;
    margin-bottom: 4px;

    svg {
        width: 14px;
        height: 14px;
    }
`

const SubjectGroupCard = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 8px;
`

const SubjectHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
`

const SubjectHeaderLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
`

const SubjectIconBox = styled.div`
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background-color: var(--color-primary-light);
    color: var(--color-primary-700);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    svg {
        width: 16px;
        height: 16px;
    }
`

const ProfileAvatar = styled.img`
    width: 36px;
    height: 36px;
    border-radius: 8px;
    flex-shrink: 0;
`

const SubjectNameRow = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    h3 {
        margin: 0;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
    }
`

const SubjectMeta = styled.p`
    margin: 2px 0 0;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const Badge = styled.span`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    line-height: 1.4;
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 2px 8px;
    border-radius: 6px;
    white-space: nowrap;

    &.primary {
        color: var(--color-font-emphasis);
        background-color: var(--color-primary-light);
        border-color: var(--color-primary-200);
    }
`

const AppList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const SettingItem = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 12px;

    padding: 16px 18px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    box-shadow: 0 0px 8px var(--color-shadow);

    .setting-info {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        min-width: 0;
        flex: 1;

        .setting-icon {
            width: 38px;
            height: 38px;
            border-radius: 8px;
            background-color: var(--color-card-secondary-bg);
            border: 1px solid var(--color-card-border);
            display: flex;
            justify-content: center;
            align-items: center;
            flex-shrink: 0;
            overflow: hidden;

            img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            svg {
                width: 18px;
                height: 18px;
                color: var(--color-font-secondary);
            }
        }

        .setting-name {
            min-width: 0;
            flex: 1;

            .title-line {
                display: flex;
                align-items: center;
                gap: 6px;
            }

            h2 {
                color: var(--color-font-regular);
                font-size: var(--font-size-regular);
                font-weight: var(--font-weight-bold);
                margin: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .desc {
                color: var(--color-font-secondary);
                font-size: var(--font-size-xsmall);
                margin: 2px 0 4px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .meta {
                display: block;
                color: var(--color-font-secondary);
                font-size: var(--font-size-xsmall);
                line-height: 1.4;
            }
        }
    }
`

const AppLink = styled.a`
    display: inline-flex;
    align-items: center;
    color: var(--color-font-secondary);
    flex-shrink: 0;

    svg {
        width: 12px;
        height: 12px;
    }

    &:hover {
        color: var(--color-font-emphasis);
    }
`

const StyledBtn = styled(Button)`
    padding: 4px 14px;
    font-size: var(--font-size-small);
    min-width: 104px;
    flex-shrink: 0;
    border-width: 1px;

    &:hover:not(:disabled) {
        transform: scale(1.01);
    }
`

const EmptyCard = styled.div`
    padding: 16px 18px;
    border-radius: 8px;
    border: 1px dashed var(--color-card-border);
    background-color: var(--color-card-bg);
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
    text-align: center;
`

const GroupHeaderSkeleton = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
    margin-top: 20px;
`

const SkeletonCardRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 18px;
    border-radius: 8px;
    background-color: var(--color-card-bg);
    box-shadow: 0 0px 8px var(--color-shadow);
`
