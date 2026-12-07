import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import { type FormEvent, useState } from 'react'
import { FaKey, FaShieldHalved } from 'react-icons/fa6'
import { Link } from 'react-router'

interface AuthorizeElevateWidgetProps {
    submitting: boolean
    loginSwitchUrl: string
    onElevate: (password: string) => Promise<boolean>
    onAbort: () => void
}

const AuthorizeElevateWidget = ({ submitting, loginSwitchUrl, onElevate, onAbort }: AuthorizeElevateWidgetProps) => {
    const [password, setPassword] = useState('')

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()
        if (submitting || !password.trim()) return
        const ok = await onElevate(password)
        if (!ok) {
            setPassword('')
        }
    }

    return (
        <Container onSubmit={handleSubmit}>
            <IconBadge>
                <FaShieldHalved />
            </IconBadge>
            <Title>需要提升会话权限</Title>
            <Description>
                该应用请求 <strong>账号级 (User)</strong>{' '}
                授权，但当前登录会话属于受限次级会话。请输入您的主账号密码以提升会话权限并继续。
            </Description>

            <InputBlock>
                <FieldLabel htmlFor="elevate-password">主账号密码</FieldLabel>
                <Input
                    id="elevate-password"
                    type="password"
                    autoComplete="current-password"
                    icon={<FaKey />}
                    placeholder="请输入主账号密码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    autoFocus
                />
            </InputBlock>

            <ButtonGroup>
                <StyledBtn type="button" variant="secondary" onClick={onAbort} disabled={submitting}>
                    中止授权
                </StyledBtn>
                <StyledBtn
                    type="submit"
                    variant={submitting || !password.trim() ? 'disabled' : 'primary'}
                    disabled={submitting || !password.trim()}
                >
                    {submitting ? '验证中...' : '验证并继续'}
                </StyledBtn>
            </ButtonGroup>

            <StyledLink to={loginSwitchUrl}>使用其他账户登录</StyledLink>
        </Container>
    )
}

export default AuthorizeElevateWidget

const Container = styled.form`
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

const IconBadge = styled.div`
    width: 60px;
    height: 60px;
    border-radius: 16px;
    background-color: var(--color-primary-light);
    border: 1px solid var(--color-primary-200);
    color: var(--color-primary-700);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;

    svg {
        width: 26px;
        height: 26px;
    }
`

const Title = styled.h2`
    margin: 0;
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    text-align: center;
`

const Description = styled.p`
    margin: 12px 0 24px;
    font-size: var(--font-size-small);
    line-height: 1.6;
    color: var(--color-font-secondary);
    text-align: center;

    strong {
        color: var(--color-font-emphasis);
    }
`

const InputBlock = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
`

const FieldLabel = styled.label`
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
`

const ButtonGroup = styled.div`
    display: flex;
    gap: 32px;
    width: min(100%, 364px);
    justify-content: space-around;
    margin-top: 20px;
`

const StyledBtn = styled(Button)`
    padding: 8px 24px;
`

const StyledLink = styled(Link)`
    font-size: var(--font-size-regular);
    color: var(--color-font-secondary);
    text-decoration: none;
    margin-top: 28px;

    &:hover {
        color: var(--color-font-emphasis);
    }
`
