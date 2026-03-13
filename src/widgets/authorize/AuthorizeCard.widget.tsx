import styled from '@emotion/styled'
import { SuccessIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { FaUser } from 'react-icons/fa6'
import { IoMdMail } from 'react-icons/io'
import { Link } from 'react-router'

const AuthorizeCardWidget = () => {
    return (
        <Container>
            <AppInfo>
                <AppBasicInfo>
                    <div className="app-icon">
                        <img src="https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png" alt="" />
                        <span className="verified-icon">
                            <SuccessIcon bg="green" size={16} />
                        </span>
                    </div>
                    <div className="app-info">
                        <h2>App Name</h2>
                        <p>https://example.com</p>
                    </div>
                </AppBasicInfo>
                <AppDescription>
                    <h2>应用描述</h2>
                    <p>这是一个示例App，用于演示应用授权流程。</p>
                </AppDescription>
            </AppInfo>
            <Splitter />
            <PermissionRequirements>
                <h2>需要访问您的身份</h2>
                <p>
                    应用 <span>App Name</span> 正在请求访问下列数据
                </p>
                <PermissionList>
                    <PermissionItem>
                        <div className="permission-info">
                            <div className="permission-icon">
                                <IoMdMail />
                            </div>
                            <div className="permission-description">
                                <h3>获取账户基础数据</h3>
                                <span className="labels">必要</span>
                                <p>获取您的邮箱以创建您的 MIAOMC 社区账号</p>
                            </div>
                        </div>
                        <div>
                            <Label>只读访问</Label>
                        </div>
                    </PermissionItem>
                    <PermissionItem>
                        <div className="permission-info">
                            <div className="permission-icon">
                                <FaUser />
                            </div>
                            <div className="permission-description">
                                <h3>获取身份数据</h3>
                                <span className="labels">必要</span>
                                <p>获取您的身份数据以完善您的 MIAOMC 社区 账号信息</p>
                            </div>
                        </div>
                        <div className="permission-info">
                            <Label>只读访问</Label>
                        </div>
                    </PermissionItem>
                </PermissionList>
            </PermissionRequirements>
            <Splitter />
            <ProfileSection>
                <h2>身份选择</h2>
                <p>选择身份以继续进行操作</p>
                <ProfileGroup>
                    <ProfileItem>
                        <div className="profile-info">
                            <img
                                className="avatar"
                                src="https://i1.mcobj.com/imgb/u1/20260313_69b3c8c476b38.png"
                                alt="avatar"
                            />
                            <div className="profile-description">
                                <h3>KumaKorin</h3>
                                <p>超级管理员</p>
                            </div>
                        </div>
                        <div>
                            <Label className="primary">主要身份</Label>
                        </div>
                    </ProfileItem>
                </ProfileGroup>
                <ProfileGroup>
                    <ProfileItem className="active">
                        <div className="profile-info">
                            <img
                                className="avatar"
                                src="https://i1.mcobj.com/imgb/u1/20260313_69b3cd95683b0.png"
                                alt="avatar"
                            />
                            <div className="profile-description">
                                <h3>KumaAli</h3>
                                <p>玩家</p>
                            </div>
                        </div>
                        <div>
                            <Label>次要身份</Label>
                        </div>
                    </ProfileItem>
                </ProfileGroup>
            </ProfileSection>
            <ButtonGroup>
                <StyledBtn variant="secondary">中止授权</StyledBtn>
                <StyledBtn variant="primary">确认授权</StyledBtn>
            </ButtonGroup>
            <StyledLink to="/login">使用其他账户登录</StyledLink>
        </Container>
    )
}

export default AuthorizeCardWidget

const StyledLink = styled(Link)`
    font-size: var(--font-size-regular);
    color: var(--color-font-secondary);
    text-decoration: none;
    margin-top: 32px;
`

const StyledBtn = styled(Button)`
    padding: 6px 24px;
`

const ButtonGroup = styled.div`
    display: flex;
    gap: 32px;
    width: min(100%, 364px);
    justify-content: space-around;
    margin-top: 16px;
`

const ProfileItem = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 16px;
    background-color: var(--color-profileitem-bg);
    border: 1px solid var(--color-profileitem-border);
    border-radius: 16px;

    width: min(100%, 328px);
    min-width: 256px;

    transition: all 0.2s ease;

    .avatar {
        width: 32px;
        height: 32px;
        border-radius: 4px;
    }

    .profile-info {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 16px;
        margin-right: auto;

        .profile-description {
            display: flex;
            flex-direction: column;

            h3 {
                margin: 0;
                font-size: var(--font-size-medium);
                color: var(--color-font-regular);
                font-weight: var(--font-weight-bold);
            }

            p {
                margin: 0;
                font-size: var(--font-size-small);
                color: var(--color-font-secondary);
            }
        }
    }

    &.active {
        border-color: var(--color-emphasis);
        background-color: var(--color-primary-selected);
    }

    :hover {
        transform: scale(1.02);
        box-shadow: 0 4px 12px var(--color-shadow);
    }
`

const ProfileGroup = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: 16px;
    margin-bottom: 16px;
`

const ProfileSection = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;

    h2 {
        margin: 0;
        font-size: var(--font-size-large);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }

    p {
        margin: 8px 0 16px 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
    }
`

const Label = styled.span`
    display: flex;
    font-size: var(--font-size-small);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 12px;
    border-radius: 10px;

    &.primary {
        color: var(--color-font-emphasis);
    }
`

const PermissionItem = styled.div`
    display: flex;
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    .permission-info {
        display: flex;
        flex-direction: row;
        align-items: center;
    }

    .permission-icon {
        width: 42px;
        height: 42px;
        background-color: var(--color-permission-icon-bg);
        border: 2px solid var(--color-permission-icon-border);
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;

        svg {
            height: 22px;
            width: auto;
            color: var(--color-permission-icon);
        }
    }

    .permission-description {
        margin-left: 16px;
        .labels {
            display: inline-block;
            font-size: var(--font-size-xsmall);
            color: var(--color-label);
            background-color: var(--color-label-bg);
            border: 1px solid var(--color-label-border);
            padding: 3px 12px;
            border-radius: 10px;
            margin-left: 8px;
        }
        h3 {
            display: inline-block;
            margin: 0;
            font-size: var(--font-size-medium);
            color: var(--color-font-regular);
            font-weight: var(--font-weight-regular);
        }
        p {
            margin: 0;
            font-size: var(--font-size-small);
            color: var(--color-font-secondary);
        }
    }
`

const PermissionList = styled.div`
    display: flex;
    flex-direction: column;

    gap: 32px;
    margin-top: 8px;
    width: 100%;
`

const PermissionRequirements = styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    align-items: center;
    margin-bottom: 16px;

    h2 {
        margin: 0;
        font-size: var(--font-size-large);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }

    p {
        margin: 8px 0 16px 0;
        font-size: var(--font-size-regular);
        span {
            font-weight: var(--font-weight-bold);
        }
    }
`

const Container = styled.div`
    width: min(100%, 512px);
    padding: 32px 38px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 0px 12px var(--color-shadow);
    user-select: none;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 24px 0;
`

const AppInfo = styled.div`
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    gap: 24px;
`

const AppBasicInfo = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 18px;

    .app-icon {
        position: relative;
        display: flex;
        width: 48px;
        height: 48px;
        border: 1px solid var(--color-appicon-border);
        background-color: var(--color-appicon-bg);
        border-radius: 12px;
        align-items: center;
        justify-content: center;

        img {
            height: 38px;
            width: auto;
        }

        .verified-icon {
            position: absolute;
            right: -8px;
            bottom: -8px;
        }
    }

    .app-info {
        display: flex;
        flex-direction: column;
        justify-content: center;

        h2 {
            margin: 0;
            font-size: var(--font-size-medium);
            color: var(--color-font-regular);
            font-weight: var(--font-weight-bold);
        }
        p {
            margin: 0;
            font-size: var(--font-size-small);
            color: var(--color-font-secondary);
        }
    }
`

const AppDescription = styled.div`
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 200px;

    h2 {
        margin: 0;
        font-size: var(--font-size-medium);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }

    p {
        margin: 0;
        max-width: 512px;
        font-size: var(--font-size-xsmall);
        color: var(--color-font-secondary);
        line-height: 1.5;

        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
`
