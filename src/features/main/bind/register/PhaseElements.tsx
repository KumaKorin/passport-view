import styled from '@emotion/styled'
import { useBindAPI } from '@features/main/bind/useBindAPI'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import React, { useEffect, useRef } from 'react'
import { FaKey, FaUnlock } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { Link } from 'react-router'

type RegisterToBindPhaseElementProps = {
    currentPhase: 'fill' | 'verify' | 'complete'
    handleNext: () => void
}

export const RegisterToBindPhaseElement = ({ currentPhase, handleNext }: RegisterToBindPhaseElementProps) => {
    const { stage, error, submitBind, reset } = useBindAPI()

    const email = useRef<HTMLInputElement>(null)
    const password = useRef<HTMLInputElement>(null)
    const OTP = useRef<HTMLInputElement>(null)
    const registerCredentialRef = useRef<{ identifier: string; password: string } | null>(null)

    useEffect(() => {
        reset()
    }, [currentPhase, reset])

    const handleBinding = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (stage === 'loading') return

        if (currentPhase === 'fill') {
            if (!email.current || !password.current) return

            const identifier = email.current.value.trim()
            const passwordValue = password.current.value

            const success = await submitBind({
                type: 'new',
                identifier,
                password: passwordValue,
                OTP: null
            })

            if (success) {
                registerCredentialRef.current = { identifier, password: passwordValue }
                handleNext()
            }
            return
        }

        if (currentPhase === 'verify') {
            if (!OTP.current || !registerCredentialRef.current) return

            const success = await submitBind({
                type: 'new',
                identifier: registerCredentialRef.current.identifier,
                password: registerCredentialRef.current.password,
                OTP: OTP.current.value.trim() || null
            })

            if (success) {
                handleNext()
            }
        }
    }

    return currentPhase === 'fill' ? (
        <StyledForm key="fillInformation" onSubmit={handleBinding}>
            <InputGroup>
                <StyledInput
                    placeholder={'请输入邮箱地址'}
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    icon={<MdEmail />}
                    ref={email}
                ></StyledInput>
                <StyledInput
                    placeholder={'请输入密码'}
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    icon={<FaKey />}
                    ref={password}
                ></StyledInput>
            </InputGroup>
            {error && <ErrorText>{error}</ErrorText>}
            <StyledBtn variant={stage === 'idle' ? 'primary' : 'disabled'} type="submit" disabled={stage !== 'idle'}>
                {stage === 'idle' ? '注册并绑定' : '请稍候...'}
            </StyledBtn>
            <TipsGroup>
                {/*Todo: 这里的链接地址需要修改为绑定方式选择页*/}
                <Link to="/bind">已有账户？点击重新选择绑定方式。</Link>
            </TipsGroup>
        </StyledForm>
    ) : (
        <StyledForm key="verifyEmail" onSubmit={handleBinding}>
            <InputGroup>
                <StyledInput
                    placeholder={'请输入邮件验证码'}
                    id="emailCode"
                    name="emailCode"
                    required
                    icon={<FaUnlock />}
                    ref={OTP}
                ></StyledInput>
            </InputGroup>
            {error && <ErrorText>{error}</ErrorText>}
            <StyledBtn variant={stage === 'idle' ? 'primary' : 'disabled'} type="submit" disabled={stage !== 'idle'}>
                {stage === 'idle' ? '验证邮箱' : '验证中...'}
            </StyledBtn>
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
