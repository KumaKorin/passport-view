import styled from '@emotion/styled'
import { normalizeProfileRole, normalizeProfileStatus, profileTextMap } from '@maps/profile.text.map'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import { Button } from '@ui/Button.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import { useToast } from '@ui/Toast.ui'
import { formatDateTime } from '@utils/formatDateTime'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import { sortProfilesByPrimaryAndCreatedAt } from '@utils/sortProfiles'
import TipsWidget from '@widgets/common/Tips.widget'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { useProfileAPI } from './useProfileAPI'

interface ProfileProps {
    profiles?: Array<ProfileItem>
}

const ProfileFeature = ({ profiles: defaultProfiles = [] }: ProfileProps) => {
    const { profiles, loading, initialized, fetchProfileList, setPrimaryProfile } = useProfileAPI()
    const [switching, setSwitching] = useState(false)
    const { showInfo, showError } = useToast()
    const navigate = useNavigate()

    useEffect(() => {
        fetchProfileList()
    }, [fetchProfileList])

    const handleSetPrimary = async (profileId: string) => {
        if (switching || loading) return
        setSwitching(true)
        const res = await setPrimaryProfile({ profile_id: profileId })
        setSwitching(false)
        if (res.success) {
            showInfo('主要身份切换完成')
            navigate('/dashboard/overview')
        } else {
            showError(res.message || '切换主要身份失败')
        }
    }

    const sourceProfiles = profiles.length > 0 ? profiles : defaultProfiles
    const displayProfiles = sortProfilesByPrimaryAndCreatedAt(sourceProfiles, (profile) => ({
        isPrimary: profile.is_primary,
        createdAt: profile.created_at
    }))
    const initialLoading = !initialized && displayProfiles.length === 0

    return (
        <Wrapper>
            <div>
                <TipsWidget
                    message="这是您的身份管理界面，您可以在这里查看和管理您的所有身份。每个身份都代表了一个独立的账户，您可以为不同的应用或服务创建不同的身份，以保护您的隐私和安全。"
                    float={false}
                    style={{ marginBottom: '32px' }}
                />
            </div>

            <Container>
                <div>
                    <Title>
                        <h2>身份管理</h2>
                        {initialLoading ? (
                            <SkeletonText $width="96px" $height="18px" style={{ marginTop: '6px' }} />
                        ) : (
                            <p>
                                共 <b>{displayProfiles.length}</b> 个身份
                                {(loading || switching) && (
                                    <span
                                        style={{ marginLeft: 16, color: 'var(--color-primary-500)', fontSize: '14px' }}
                                    >
                                        ↻ {switching ? '正在切换主要身份...' : '正在同步数据...'}
                                    </span>
                                )}
                            </p>
                        )}
                    </Title>
                </div>

                <ProfileContainer>
                    {initialLoading ? (
                        [0, 1].map((idx) => (
                            <ProfileSkeletonCard key={idx}>
                                <ProfileSkeletonHeader>
                                    <SkeletonCircle $size="48px" $radius="10px" />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                                        <SkeletonText $width="120px" $height="18px" />
                                        <SkeletonBox $width="68px" $height="22px" $radius="6px" />
                                    </div>
                                </ProfileSkeletonHeader>
                                <div
                                    style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}
                                >
                                    <SkeletonText $width="80%" $height="14px" />
                                    <SkeletonText $width="65%" $height="14px" />
                                    <SkeletonText $width="72%" $height="14px" />
                                </div>
                                <SkeletonBox $width="100%" $height="38px" $radius="8px" style={{ marginTop: '20px' }} />
                            </ProfileSkeletonCard>
                        ))
                    ) : displayProfiles.length === 0 ? (
                        <SoftReveal>
                            <p>暂无身份</p>
                        </SoftReveal>
                    ) : (
                        displayProfiles.map((item) => (
                            <SoftReveal key={item.id} style={{ display: 'flex' }}>
                                <ProfileCardWidget
                                    profile={item}
                                    loading={loading || switching}
                                    setPrimary={() => handleSetPrimary(item.id)}
                                />
                            </SoftReveal>
                        ))
                    )}
                </ProfileContainer>
            </Container>
        </Wrapper>
    )
}

const ProfileCardWidget = ({
    profile,
    loading,
    setPrimary
}: {
    profile: ProfileItem
    loading: boolean
    setPrimary: () => void
}) => {
    const roleKey = normalizeProfileRole(profile.player?.role)
    const statusKey = normalizeProfileStatus(profile.status)
    const statusClassName =
        statusKey === 'active'
            ? 'success'
            : statusKey === 'suspended'
              ? 'warning'
              : statusKey === 'banned'
                ? 'error'
                : 'inactive'
    return (
        <ProfileCard>
            <ProfileBasicInfo>
                <div className="basic-info">
                    <img
                        src={profile.player?.id ? getProfileAvatar(profile.player.player_name) : DEFAULT_AVATAR_URL}
                        alt="Avatar"
                    />
                    <div className="basic-info-text">
                        <h4>{profile.player?.player_name || '未绑定玩家'}</h4>
                        <p>{profile.id}</p>
                    </div>
                </div>
                <div>
                    <Label className={profile.is_primary ? 'primary' : ''}>
                        {profile.is_primary ? '主要身份' : '次要身份'}
                    </Label>
                </div>
            </ProfileBasicInfo>
            <ProfileLabelGroup>
                <Label className={statusClassName}>{profileTextMap.status[statusKey]}</Label>
                <Label>{profileTextMap.role[roleKey]}</Label>
            </ProfileLabelGroup>
            <Splitter />
            <ProfileCreateTime>
                <p>首次创建时间</p>
                <p>{formatDateTime(profile.created_at)}</p>
            </ProfileCreateTime>
            <ProfileBtnGroup>
                <StyledBtn
                    variant={profile.is_primary || loading ? 'disabled' : 'primary'}
                    disabled={profile.is_primary || loading}
                    onClick={() => !profile.is_primary && !loading && setPrimary()}
                >
                    {loading && !profile.is_primary ? '设置中...' : '设为主要'}
                </StyledBtn>
                <StyledBtn variant="disabled" disabled={true} title="如需删除身份，请联系客服">
                    删除身份
                </StyledBtn>
            </ProfileBtnGroup>
        </ProfileCard>
    )
}

export default ProfileFeature

const ProfileCreateTime = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;

    p {
        margin: 0;
        font-size: var(--font-size-small);
        color: var(--color-font-secondary);
    }
`

const StyledBtn = styled(Button)`
    padding: 6px 16px;
    width: 100%;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 16px 0;
`

const ProfileBtnGroup = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 16px;

    justify-content: space-between;
`

const ProfileLabelGroup = styled.div`
    margin-top: 16px;
    display: flex;
    gap: 12px;

    span {
        font-size: var(--font-size-xsmall);
        border-radius: 6px;
    }
`

const ProfileBasicInfo = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;

    gap: 12px;

    > .basic-info {
        flex: 1 1 auto;
        min-width: 0;
    }

    > div:last-of-type {
        flex-shrink: 0;
    }

    .basic-info {
        display: flex;
        align-items: center;
        gap: 12px;

        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);

        img {
            width: 32px;
            height: 32px;
            border-radius: 16%;
        }

        .basic-info-text {
            display: flex;
            flex-direction: column;

            h4 {
                margin: 0;
                font-size: var(--font-size-regular);
                color: var(--color-font-regular);
                font-weight: var(--font-weight-bold);
            }

            p {
                margin: 0;
                font-size: var(--font-size-xsmall);
                color: var(--color-font-secondary);
                font-weight: var(--font-weight-regular);

                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                font-family: var(--font-family-monospace);
            }
        }
    }
`

const ProfileCard = styled.div`
    grid-column: span 1;

    width: 100%;
    min-width: 0;
    box-sizing: border-box;

    padding: 16px;

    display: flex;
    flex-direction: column;

    background-color: var(--color-card-secondary-bg);
    border-radius: 8px;
    border: 1px solid var(--color-card-border);
    transition: all 0.2s ease;

    :hover {
        box-shadow: 0 0px 4px var(--color-shadow);
    }
`

const ProfileContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 32px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`

const Label = styled.span`
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    line-height: 1.4;
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 3px 10px;
    border-radius: 6px;

    &.primary {
        color: var(--color-primary-700);
        background-color: var(--color-primary-light);
        border-color: var(--color-primary-200);
    }

    &.success {
        color: var(--color-label-success);
        background-color: var(--color-label-success-bg);
        border: 1px solid transparent;
    }

    &.inactive {
        color: var(--color-font-secondary);
        background-color: var(--color-label-bg);
        border-color: var(--color-card-border);
    }

    &.warning {
        color: #d97706;
        background-color: rgba(245, 158, 11, 0.12);
        border-color: rgba(245, 158, 11, 0.3);
    }

    &.error {
        color: var(--color-danger);
        background-color: var(--color-danger-bg);
        border-color: var(--color-danger-border);
    }
`

const Title = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    position: relative;

    h2 {
        display: inline;
        font-size: var(--font-size-xmedium);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
        margin: 0;
        margin-right: 16px;
    }

    p {
        margin: 0;
        font-size: var(--font-size-small);
        color: var(--color-font-regular);

        b {
            color: var(--color-font-regular);
            font-weight: var(--font-weight-bold);
        }
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    flex: 1;
    width: 100%;
    height: 100%;

    margin: 32px;
    max-width: calc(100% - 64px);

    box-sizing: border-box;
`

const Container = styled.div`
    height: 100%;
    gap: 32px;

    display: flex;
    flex-direction: column;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
        margin: 16px;
        padding: 16px;
    }

    background-color: var(--color-card-bg);
    border-radius: 8px;
    padding: 24px;

    box-shadow: 0 2px 10px var(--color-shadow);
`

const ProfileSkeletonCard = styled.div`
    display: flex;
    flex-direction: column;
    padding: 20px;
    border-radius: 10px;
    background-color: var(--color-card-secondary-bg);
    border: 1px solid var(--color-card-border);
`

const ProfileSkeletonHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
`
