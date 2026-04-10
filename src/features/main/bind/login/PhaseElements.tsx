import styled from '@emotion/styled'
import { useBindAPI } from '@features/main/bind/useBindAPI'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import React, { useRef } from 'react'
import { FaKey } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { Link } from 'react-router'

export const LoginToBindPhaseElement = ({ buttonActions }: { buttonActions: () => void }) => {
    const { stage, error, submitBind } = useBindAPI()
    const identifier = useRef<HTMLInputElement>(null)
    const password = useRef<HTMLInputElement>(null)

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (stage === 'loading' || !identifier.current || !password.current) return

        const success = await submitBind({
            type: 'login',
            identifier: identifier.current.value.trim(),
            password: password.current.value,
            OTP: null
        })

        if (success) {
            buttonActions()
        }
    }

    return (
        <StyledForm key="fillInformation" onSubmit={handleSubmit}>
            <InputGroup>
                <StyledInput
                    placeholder={'请输入邮箱地址或用户名'}
                    id="identifier"
                    name="identifier"
                    autoComplete="username"
                    required
                    icon={<MdEmail />}
                    ref={identifier}
                ></StyledInput>
                <StyledInput
                    placeholder={'请输入密码'}
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    icon={<FaKey />}
                    ref={password}
                ></StyledInput>
            </InputGroup>
            {error && <ErrorText>{error}</ErrorText>}
            <StyledBtn variant={stage === 'idle' ? 'primary' : 'disabled'} type="submit" disabled={stage !== 'idle'}>
                {stage === 'idle' ? '登录并绑定' : '请稍候...'}
            </StyledBtn>
            <TipsGroup>
                {/*Todo: 这里的链接地址需要修改为绑定方式选择页*/}
                <Link to="/bind">没有账户？点击重新选择绑定方式。</Link>
            </TipsGroup>
        </StyledForm>
    )
}

const ErrorText = styled.p`
    color: var(--color-danger);
    font-size: var(--font-size-small);
    width: min(100%, 300px);
    margin: 12px auto 0;
    text-align: center;
`

const InputGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
`

const StyledInput = styled(Input)`
    width: min(100%, 300px);
    margin: 0 auto;

    transition: all 0.2s;
`

const StyledForm = styled.form`
    width: 100%;
    max-width: 400px;
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const TipsGroup = styled.div`
    display: flex;
    width: min(100%, 230px);
    margin-top: 32px;
    justify-content: center;
    a {
        display: inline-block;
        text-decoration: none;
        color: var(--color-font-secondary);
        font-size: var(--font-size-small);
        gap: 16px;
    }
`

const StyledBtn = styled(Button)`
    width: min(100%, 300px);
    font-size: var(--font-size-small);
    padding: 8px 32px;
    margin-top: 32px;
`
