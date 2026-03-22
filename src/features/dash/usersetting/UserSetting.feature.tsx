import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { BiSolidLogIn, BiSolidLogOut } from 'react-icons/bi'
import { FaKey, FaTrashCan, FaUser } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'

const UserSettingFeature = () => {
    return (
        <Wrapper>
            <Container>
                <Title>我的账户</Title>
                <SubTitle>管理你的身份信息与安全设置</SubTitle>
                <SettingContainer>
                    <p>账户信息</p>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaUser />
                            </div>
                            <div className="setting-name">
                                <h2>Passport UID</h2>
                                <p>miao_a1b2c3d4</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost">复制UID</StyledBtn>
                    </SettingItem>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <MdEmail />
                            </div>
                            <div className="setting-name">
                                <h2>账户绑定邮箱</h2>
                                <p>kumakorin@example.com</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost">修改邮箱</StyledBtn>
                    </SettingItem>

                    <p>安全设置</p>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaKey />
                            </div>
                            <div className="setting-name">
                                <h2>账户密码</h2>
                                <p className="success">当前密码已设置</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost">修改密码</StyledBtn>
                    </SettingItem>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <BiSolidLogIn />
                            </div>
                            <div className="setting-name">
                                <h2>上次活跃</h2>
                                <p>2026年03月22日 14:30:00 浙江宁波</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost">查看更多</StyledBtn>
                    </SettingItem>
                    <DangerDivider>
                        <div className="line" />
                        <div className="label">危险操作</div>
                        <div className="line" />
                    </DangerDivider>
                    <DangerSettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <BiSolidLogOut />
                            </div>
                            <div className="setting-name">
                                <h2>登出全部会话</h2>
                                <p>强制作废关于当前账户的所有会话（包括当前会话）</p>
                            </div>
                        </div>
                        <StyledBtn variant="dangerGhost">登出会话</StyledBtn>
                    </DangerSettingItem>
                    <DangerSettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaTrashCan />
                            </div>
                            <div className="setting-name">
                                <h2>删除账户</h2>
                                <p>永久删除当前账户及其所有数据</p>
                            </div>
                        </div>
                        <StyledBtn variant="danger">联系管理员</StyledBtn>
                    </DangerSettingItem>
                </SettingContainer>
            </Container>
        </Wrapper>
    )
}

export default UserSettingFeature

const DangerDivider = styled.div`
    display: flex;
    align-items: center;
    margin-top: 20px;
    margin-bottom: 8px;

    .line {
        height: 1px;
        flex: 1;
        background: linear-gradient(90deg, transparent, var(--color-danger-border), transparent);
    }

    .label {
        font-size: var(--font-size-small);
        font-weight: 600;
        letter-spacing: 1px;
        text-transform: uppercase;
        color: hsla(0, 84%, 60%, 0.45);
    }
`

const StyledBtn = styled(Button)`
    padding: 4px 18px;
    font-size: var(--font-size-small);
    width: 120px;

    border-width: 0.1px;

    :hover {
        transform: scale(1.01);
    }
`

const SettingItem = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    padding: 16px 18px;
    background-color: var(--color-card-bg);
    border-radius: 8px;

    box-shadow: 0 0px 8px var(--color-shadow);

    .setting-info {
        display: flex;
        flex-direction: row;
        gap: 12px;

        .setting-icon {
            width: 34px;
            height: 34px;
            border-radius: 8px;
            background-color: var(--color-card-secondary-bg);
            border: 1px solid var(--color-card-secondary-border);
            display: flex;
            justify-content: center;
            align-items: center;

            svg {
                width: 18px;
                height: 18px;
                color: var(--color-font-secondary);
            }
        }

        .setting-name {
            h2 {
                color: var(--color-font-secondary);
                font-size: var(--font-size-xsmall);
                font-weight: var(--font-weight-regular);
                margin: 0;
            }
            p {
                color: var(--color-font-regular);
                font-size: var(--font-size-small);
                font-weight: var(--font-weight-bold);
                margin: 0;

                &.success {
                    color: var(--color-success);
                }

                &.danger {
                    color: var(--color-danger);
                }
            }
        }
    }
`

const DangerSettingItem = styled(SettingItem)`
    background-color: var(--color-danger-card);
    border: 1px solid var(--color-danger-border);
    box-shadow: none;

    .setting-info {
        .setting-icon {
            background-color: var(--color-danger-bg);
            border: 1px solid var(--color-danger-border);

            svg {
                color: var(--color-danger);
            }
        }

        .setting-name {
            h2 {
                font-size: var(--font-size-regular);
                font-weight: var(--font-weight-bold);
                color: var(--color-danger);
            }
            p {
                font-size: var(--font-size-xsmall);
                font-weight: var(--font-weight-regular);
                color: var(--color-danger-hover);
            }
        }
    }
`

const SettingContainer = styled.div`
    margin-top: 8px;
    display: flex;
    flex-direction: column;

    gap: 8px;

    p {
        font-size: var(--font-size-small);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-secondary);
        margin: 0;
        margin-top: 20px;
        margin-bottom: 4px;
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 648px;
    margin: 32px auto;
    user-select: none;
`

const Container = styled.div`
    width: auto;
    padding: 24px;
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
