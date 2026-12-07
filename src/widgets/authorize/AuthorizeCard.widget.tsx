import styled from '@emotion/styled'
import type { AuthorizeAppInfo, AuthorizeSubject } from '@features/main/authorize/useAuthorizeAPI'
import { getScopeDisplayInfo } from '@maps/oauth.scope.map'
import { SuccessIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { AnimatePresence, motion } from 'framer-motion'
import { FaFingerprint, FaIdCard, FaShieldHalved, FaUser } from 'react-icons/fa6'
import { IoMail } from 'react-icons/io5'
import { PiPlugsFill } from 'react-icons/pi'
import { Link } from 'react-router'

export interface AuthorizeCardWidgetProps {
    step: 'select' | 'authorize'
    subjectType: 'user' | 'profile'
    app?: AuthorizeAppInfo | null
    subjects: AuthorizeSubject[]
    selectedSubject: AuthorizeSubject | null
    submitting?: boolean
    loginSwitchUrl: string
    onSubjectSelect: (subject: AuthorizeSubject) => void
    onConfirm: () => void
    onAbort: () => void
    onBackToSelect?: () => void
}

const getScopeIcon = (scope: string) => {
    switch (scope) {
        case 'passport:identity:email':
            return <IoMail />
        case 'passport:identity:real_id':
            return <FaFingerprint />
        case 'passport:identity:full':
            return <FaIdCard />
        case 'passport:identity:none':
            return <FaShieldHalved />
        default:
            return <FaUser />
    }
}

const AuthorizeCardWidget = (props: AuthorizeCardWidgetProps) => {
    const {
        step,
        subjectType,
        app,
        subjects,
        selectedSubject,
        submitting = false,
        loginSwitchUrl,
        onSubjectSelect,
        onConfirm,
        onAbort
    } = props

    if (!app) {
        return null
    }

    const scopeList = app.scopes.length > 0 ? app.scopes : ['passport:identity:none']

    const confirmButtonLabel = (() => {
        if (submitting) return '处理中...'
        if (step === 'select') {
            return '确认授权'
        }
        return '授权并继续'
    })()

    return (
        <Container>
            <AppInfo>
                <AppBasicInfo>
                    <div className="app-icon">
                        {app.app_icon ? <img src={app.app_icon} alt="" /> : <PiPlugsFill />}
                        <span className="verified-icon">
                            <SuccessIcon bg="green" size={16} />
                        </span>
                    </div>
                    <div className="app-info">
                        <h2>{app.name}</h2>
                        <p>{app.app_url || ''}</p>
                    </div>
                </AppBasicInfo>
                <AppDescription>
                    <h2>应用描述</h2>
                    <p>{app.description || '暂无描述'}</p>
                </AppDescription>
            </AppInfo>
            <Splitter />

            <StepBody>
                <AnimatePresence mode="wait" initial={false}>
                    {step === 'select' ? (
                        <motion.div
                            key="select"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            style={{ width: '100%' }}
                        >
                            <ProfileSection>
                                <h2>身份选择</h2>
                                <p>选择身份以继续进行操作</p>
                                <ProfileGroup>
                                    {subjects.length > 0 ? (
                                        subjects.map((profile) => (
                                            <ProfileItem
                                                key={profile.id}
                                                className={selectedSubject?.id === profile.id ? 'active' : ''}
                                                onClick={() => !submitting && onSubjectSelect(profile)}
                                            >
                                                <div className="profile-info">
                                                    {profile.avatar ? (
                                                        <img className="avatar" src={profile.avatar} alt="avatar" />
                                                    ) : (
                                                        <div className="avatar-placeholder">
                                                            {profile.name.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="profile-description">
                                                        <h3>{profile.name}</h3>
                                                        <p>{profile.role}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label className={profile.isPrimary ? 'primary' : ''}>
                                                        {profile.isPrimary ? '主要身份' : '次要身份'}
                                                    </Label>
                                                </div>
                                            </ProfileItem>
                                        ))
                                    ) : (
                                        <p>暂无可用身份</p>
                                    )}
                                </ProfileGroup>
                            </ProfileSection>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="authorize"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            style={{ width: '100%' }}
                        >
                            <PermissionRequirements>
                                <h2>{subjectType === 'user' ? '账号授权' : '身份授权'}</h2>
                                <p>
                                    应用{' '}
                                    <span style={{ fontWeight: 'bold', color: 'var(--color-font-emphasis)' }}>
                                        {app.name}
                                    </span>{' '}
                                    正在请求访问下列数据
                                </p>
                                <PermissionList>
                                    {scopeList.map((scope) => {
                                        const info = getScopeDisplayInfo(scope)
                                        return (
                                            <PermissionItem key={scope}>
                                                <div className="permission-info">
                                                    <div className="permission-icon">{getScopeIcon(scope)}</div>
                                                    <div className="permission-description">
                                                        <h3>{info.title}</h3>
                                                        <span className="labels">{info.tag}</span>
                                                        <p>{info.description}</p>
                                                    </div>
                                                </div>
                                                <div style={{ flexShrink: 0, marginLeft: '12px' }}>
                                                    <Label>{info.accessLabel}</Label>
                                                </div>
                                            </PermissionItem>
                                        )
                                    })}
                                </PermissionList>
                            </PermissionRequirements>
                            <Splitter />
                            <AuthorizeTips>
                                <h2>授权应用？</h2>
                                {subjectType === 'user' ? (
                                    <p>
                                        将以用户 <span>{selectedSubject?.name}</span> 登录
                                    </p>
                                ) : (
                                    <p>
                                        正在以 <span>{selectedSubject?.name}</span> 身份操作授权
                                    </p>
                                )}
                            </AuthorizeTips>
                        </motion.div>
                    )}
                </AnimatePresence>
            </StepBody>

            <ButtonGroup>
                <StyledBtn variant="secondary" onClick={onAbort} disabled={submitting}>
                    中止授权
                </StyledBtn>
                <StyledBtn
                    variant={!selectedSubject || submitting ? 'disabled' : 'primary'}
                    disabled={!selectedSubject || submitting}
                    onClick={onConfirm}
                >
                    {confirmButtonLabel}
                </StyledBtn>
            </ButtonGroup>
            <StyledLink to={loginSwitchUrl}>使用其他账户登录</StyledLink>
        </Container>
    )
}

export default AuthorizeCardWidget

const StepBody = styled.div`
    width: 100%;
`

const AuthorizeTips = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: 8px;

    h2 {
        margin: 0;
        font-size: var(--font-size-large);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }

    p {
        margin: 6px 0 16px 0;
        font-size: var(--font-size-small);
        color: var(--color-font-secondary);
        text-align: center;
        word-break: break-all;

        span {
            font-weight: var(--font-weight-bold);
            color: var(--color-font-emphasis);
        }
    }
`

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

const ProfileGroup = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: 16px;
    margin-bottom: 24px;
    margin-top: 24px;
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
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    line-height: 1.4;
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 3px 10px;
    border-radius: 6px;
    white-space: nowrap;

    &.primary {
        color: var(--color-primary-700);
        background-color: var(--color-primary-light);
        border-color: var(--color-primary-200);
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
        min-width: 0;
    }

    .permission-icon {
        width: 42px;
        height: 42px;
        flex-shrink: 0;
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
        min-width: 0;

        .labels {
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
    min-width: 0;

    .app-icon {
        position: relative;
        display: flex;
        flex-shrink: 0;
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

        svg {
            width: 22px;
            height: 22px;
            color: var(--color-font-secondary);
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
        min-width: 0;

        h2 {
            margin: 0;
            font-size: var(--font-size-medium);
            color: var(--color-font-regular);
            font-weight: var(--font-weight-bold);
        }
        p {
            margin: 0;
            font-size: var(--font-size-xsmall);
            color: var(--color-font-secondary);
            word-break: break-all;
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

const ProfileItem = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 16px;
    background-color: var(--color-profileitem-bg);
    border: 1px solid var(--color-profileitem-border);
    border-radius: 16px;
    cursor: pointer;

    width: min(100%, 328px);
    min-width: 256px;

    transition:
        border-color 0.18s ease,
        background-color 0.18s ease,
        box-shadow 0.18s ease,
        transform 0.18s ease;

    .avatar {
        width: 32px;
        height: 32px;
        border-radius: 4px;
    }

    .avatar-placeholder {
        width: 32px;
        height: 32px;
        border-radius: 4px;
        background-color: var(--color-emphasis);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-medium);
        font-weight: var(--font-weight-bold);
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
        box-shadow: 0 2px 10px rgba(235, 115, 66, 0.14);
    }

    &:hover {
        border-color: var(--color-primary-200);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px var(--color-shadow);
    }

    &.active:hover {
        border-color: var(--color-emphasis);
    }

    &:active {
        transform: translateY(0);
    }
`
