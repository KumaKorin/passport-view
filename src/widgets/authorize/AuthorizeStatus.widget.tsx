import styled from '@emotion/styled'
import { FailedIcon, StopIcon, SuccessIcon } from '@ui/BigIcons.ui'
import { Button, LinkButton } from '@ui/Button.ui'

interface AuthorizeStatusWidgetProps {
    status: 'success' | 'failed' | 'aborted'
    appName: string
    appUrl: string
    profileName?: string
    redirectUrl?: string
    countdown?: number
}

const AuthorizeStatusWidget = (props: AuthorizeStatusWidgetProps) => {
    const { status, appName, profileName, redirectUrl, countdown } = props

    const handleRedirect = () => {
        if (redirectUrl) {
            window.location.href = `${redirectUrl}`
        }
    }

    return (
        <>
            {status === 'success' ? (
                <>
                    <SuccessIcon bg="green" size={86} style={{ margin: '8px 0' }} />
                    <StatusTitle>操作完成</StatusTitle>
                    <StatusDescription>
                        您将以<span>{profileName || '未知身份'}</span>身份登录到 <span>{appName}</span>
                        {countdown !== undefined && countdown > 0 && (
                            <>
                                <br />
                                将在 <span>{countdown}秒</span> 后自动跳转至应用
                            </>
                        )}
                    </StatusDescription>
                    {redirectUrl && (
                        <StyledBtn variant="secondary" style={{ marginBottom: '16px' }} onClick={handleRedirect}>
                            如无自动跳转请点击此处
                        </StyledBtn>
                    )}
                </>
            ) : status === 'failed' ? (
                <>
                    <FailedIcon bg="red" size={86} style={{ margin: '8px 0' }} />
                    <StatusTitle>操作失败</StatusTitle>
                    <StatusDescription>操作执行过程中发生意外错误，请联系管理员处理</StatusDescription>
                    <StyledLinkBtn to="/" variant="secondary" style={{ marginBottom: '16px' }}>
                        返回首页
                    </StyledLinkBtn>
                </>
            ) : (
                <>
                    <StopIcon size={86} bg="gray" style={{ margin: '8px 0' }} />
                    <StatusTitle>您已中止操作</StatusTitle>
                    <StatusDescription>应您要求，当前操作已被系统作废</StatusDescription>
                    <StyledLinkBtn to="/" variant="secondary" style={{ marginBottom: '16px' }}>
                        返回首页
                    </StyledLinkBtn>
                </>
            )}
        </>
    )
}

export default AuthorizeStatusWidget

const StatusTitle = styled.h2`
    color: var(--color-font-regular);
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    margin: 0px;
    margin-top: 16px;
`

const StatusDescription = styled.p`
    color: var(--color-font-regular);
    font-size: var(--font-size-medium);
    margin-top: 16px;
    text-align: center;
    margin-bottom: 32px;

    span {
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);
    }
`

const StyledLinkBtn = styled(LinkButton)`
    padding: 6px 24px;
`

const StyledBtn = styled(Button)`
    padding: 6px 24px;
`
