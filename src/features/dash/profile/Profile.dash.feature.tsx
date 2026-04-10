// TODO: 1. 接入后端数据，完成身份列表的展示
//       2. 实现身份的切换和删除功能

import styled from '@emotion/styled'
import { profileTextMap } from '@maps/profile.text.map'
import type { ProfileType } from '@schema/profile.schema'
import { Button } from '@ui/Button.ui'
import TipsWidget from '@widgets/common/Tips.widget'
import AccessDeniedWidget from '@widgets/dash/common/AccessDenied.dash.widget'
import { useEffect } from 'react'

import { useProfileAPI } from './useProfileAPI'

interface ProfileProps {
    profiles?: Array<ProfileType>
}
// 完成 useProfileAPI Hook 的编写，提供获取身份列表和设置主要身份的功能
const ProfileFeature = ({ profiles: defaultProfiles = [] }: ProfileProps) => {
    const { profiles, fetchProfileList, setPrimaryProfile } = useProfileAPI()
    const hasAccess = true

    useEffect(() => {
        fetchProfileList()
    }, [fetchProfileList])

    const primaryProfile = profiles.find((profile) => profile.is_primary)
    const othersProfiles = profiles.filter((profile) => !profile.is_primary)
    const sortedProfiles = primaryProfile ? [primaryProfile, ...othersProfiles] : othersProfiles

    if (!hasAccess) return <AccessDeniedWidget />

    const displayProfiles = profiles.length > 0 ? sortedProfiles : defaultProfiles

    return (
        <Wrapper>
            <TipsWidget
                message="这是您的身份管理界面，您可以在这里查看和管理您的所有身份。每个身份都代表了一个独立的账户，您可以为不同的应用或服务创建不同的身份，以保护您的隐私和安全。"
                float={false}
                style={{ marginBottom: '32px' }}
            />

            <Container>
                <Title>
                    <h2>身份管理</h2>
                    <p>
                        共 <b>{displayProfiles.length}</b> 个身份
                    </p>
                </Title>
                <ProfileContainer>
                    {displayProfiles.length === 0 ? (
                        <p>暂无身份</p>
                    ) : (
                        displayProfiles.map((item) => (
                            <ProfileCardWidget
                                key={item.uuid}
                                profile={item}
                                setPrimary={() => setPrimaryProfile({ profile_id: item.uuid })}
                            />
                        ))
                    )}
                </ProfileContainer>
            </Container>
        </Wrapper>
    )
}

const ProfileCardWidget = ({ profile, setPrimary }: { profile: ProfileType; setPrimary: () => void }) => {
    return (
        <ProfileCard>
            <ProfileBasicInfo>
                <div className="basic-info">
                    <img src={profile.avatar} />
                    <div className="basic-info-text">
                        <h4>{profile.player_name}</h4>
                        <p>{profile.uuid}</p>
                    </div>
                </div>
                <div>
                    <Label className={profile.is_primary ? 'primary' : ''}>
                        {profile.is_primary ? '主要身份' : '次要身份'}
                    </Label>
                </div>
            </ProfileBasicInfo>
            <ProfileLabelGroup>
                <Label
                    className={
                        profile.status === 'normal' ? 'success' : profile.status === 'suspended' ? 'warning' : 'error'
                    }
                >
                    {profileTextMap.status[profile.status]}
                </Label>
                <Label>{profile.role}</Label>
            </ProfileLabelGroup>
            <Splitter />
            <ProfileCreateTime>
                <p>首次创建时间</p>
                <p>{profile.created_at}</p>
            </ProfileCreateTime>
            <ProfileBtnGroup>
                <StyledBtn
                    variant={profile.is_primary ? 'disabled' : 'primary'}
                    disabled={profile.is_primary}
                    onClick={() => !profile.is_primary && setPrimary()}
                >
                    设为主要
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

                display: -webkit-box;
                -webkit-line-clamp: 1;
                -webkit-box-orient: vertical;
                overflow: hidden;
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
    font-size: var(--font-size-small);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 10px;
    border-radius: 10px;

    &.primary {
        color: var(--color-font-emphasis);
        background-color: transparent;
    }

    &.success {
        color: var(--color-label-success);
        background-color: var(--color-label-success-bg);
        border: 0px;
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
