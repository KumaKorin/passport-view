import styled from '@emotion/styled'
import { useOtpCooldown } from '@hooks/useOtpCooldown'
import { SuccessIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import { OtpInput } from '@ui/OtpInput.ui'
import { useToast } from '@ui/Toast.ui'
import Stepper from '@widgets/common/Stepper.widget'
import { type FormEvent, useEffect, useState } from 'react'
import { FaKey, FaLock, FaUnlock, FaUser } from 'react-icons/fa6'
import { Link, useNavigate } from 'react-router'

import { useFindPasswordAPI } from './useFindPasswordAPI'

const phases = ['fill', 'verify', 'complete'] as const
type Phase = (typeof phases)[number]

const steps = [
    { title: '填写信息', description: '填写账号并设置新密码' },
    { title: '验证邮箱', description: '验证您的邮箱地址' },
    { title: '重置完成', description: '密码已更新' }
]

const ForgetPasswordFeature = () => {
    const navigate = useNavigate()
    const { stage, error, requestOtp, confirmReset, clearError, reset } = useFindPasswordAPI()
    const { remaining, isCoolingDown, startCooldown } = useOtpCooldown(60)
    const { showInfo } = useToast()

    const [phase, setPhase] = useState<Phase>('fill')
    const [account, setAccount] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [otp, setOtp] = useState('')
    const [resending, setResending] = useState(false)
    const [redirectSeconds, setRedirectSeconds] = useState(3)

    const isLoading = stage === 'loading'

    useEffect(() => {
        if (phase !== 'complete') return

        if (redirectSeconds <= 0) {
            navigate('/login', { replace: true })
            return
        }

        const timer = window.setTimeout(() => {
            setRedirectSeconds((prev) => prev - 1)
        }, 1000)

        return () => window.clearTimeout(timer)
    }, [phase, redirectSeconds, navigate])

    const handleRequestOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (isLoading) return

        const ok = await requestOtp(account, newPassword, confirmPassword)
        if (ok) {
            startCooldown(60)
            setOtp('')
            setPhase('verify')
            showInfo('验证码已发送，请查收邮箱', { position: 'top-center' })
        }
    }

    const handleConfirmReset = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (isLoading || resending) return

        const ok = await confirmReset(account, newPassword, otp)
        if (ok) {
            setRedirectSeconds(3)
            setPhase('complete')
        }
    }

    const handleResend = async () => {
        if (isLoading || resending || isCoolingDown) return

        setResending(true)
        try {
            const ok = await requestOtp(account, newPassword, confirmPassword)
            if (ok) {
                startCooldown(60)
                showInfo('验证码已重新发送', { position: 'top-center' })
            }
        } finally {
            setResending(false)
        }
    }

    const handleBackToFill = () => {
        if (isLoading || resending) return
        reset()
        setOtp('')
        setPhase('fill')
    }

    if (phase === 'complete') {
        return (
            <Wrapper>
                <Stepper steps={steps} current={phases.indexOf(phase)} shimmer />
                <Container>
                    <StatusContainer>
                        <SuccessIcon bg="green" size={72} />
                        <h3>密码重置成功</h3>
                        <p>{redirectSeconds} 秒后自动跳转至登录页</p>
                        <StyledButton
                            variant="safe"
                            type="button"
                            onClick={() => navigate('/login', { replace: true })}
                        >
                            前往登录
                        </StyledButton>
                    </StatusContainer>
                </Container>
            </Wrapper>
        )
    }

    return (
        <Wrapper>
            <Stepper steps={steps} current={phases.indexOf(phase)} shimmer />
            <Container>
                {phase === 'fill' ? (
                    <>
                        <Title>忘记密码</Title>
                        <StyledForm key="fill" onSubmit={handleRequestOtp}>
                            <InputGroup>
                                <StyledInput
                                    id="account"
                                    name="account"
                                    autoComplete="username"
                                    placeholder="请输入邮箱或用户名"
                                    icon={<FaUser />}
                                    value={account}
                                    onChange={(e) => {
                                        if (error) clearError()
                                        setAccount(e.target.value)
                                    }}
                                    maxLength={64}
                                    required
                                    disabled={isLoading}
                                />
                                <StyledInput
                                    id="newPassword"
                                    name="newPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="请输入新密码"
                                    icon={<FaKey />}
                                    value={newPassword}
                                    onChange={(e) => {
                                        if (error) clearError()
                                        setNewPassword(e.target.value)
                                    }}
                                    maxLength={64}
                                    required
                                    disabled={isLoading}
                                />
                                <StyledInput
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="请再次输入新密码"
                                    icon={<FaLock />}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        if (error) clearError()
                                        setConfirmPassword(e.target.value)
                                    }}
                                    maxLength={64}
                                    required
                                    disabled={isLoading}
                                />
                            </InputGroup>
                            {error ? <ErrorText>{error}</ErrorText> : null}
                            <StyledButton
                                variant={isLoading ? 'disabled' : 'primary'}
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? '发送中...' : '获取验证码'}
                            </StyledButton>
                            <TipsGroup>
                                <Link to="/login">返回登录</Link>
                                <Link to="mailto:support@miaomc.cn">获取帮助</Link>
                            </TipsGroup>
                        </StyledForm>
                    </>
                ) : (
                    <>
                        <Title>验证邮箱</Title>
                        <SubTitle>
                            {account.includes('@') ? (
                                <>
                                    验证码已发送至 <span>{account.trim()}</span>
                                </>
                            ) : (
                                '验证码已发送至账号绑定邮箱'
                            )}
                        </SubTitle>
                        <StyledForm key="verify" onSubmit={handleConfirmReset}>
                            <InputGroup>
                                <StyledOtpInput
                                    id="otp"
                                    name="otp"
                                    placeholder="请输入邮箱验证码"
                                    icon={<FaUnlock />}
                                    value={otp}
                                    onChange={(e) => {
                                        if (error) clearError()
                                        setOtp(e.target.value)
                                    }}
                                    maxLength={16}
                                    required
                                    autoFocus
                                    disabled={isLoading && !resending}
                                    cooldown={remaining}
                                    resending={resending}
                                    onResend={handleResend}
                                />
                            </InputGroup>
                            {error ? <ErrorText>{error}</ErrorText> : null}
                            <StyledButton
                                variant={isLoading || resending || !otp.trim() ? 'disabled' : 'primary'}
                                type="submit"
                                disabled={isLoading || resending || !otp.trim()}
                            >
                                {isLoading && !resending ? '重置中...' : '确认重置密码'}
                            </StyledButton>
                            <TipsGroup>
                                <ActionLink type="button" onClick={handleBackToFill} disabled={isLoading || resending}>
                                    返回修改
                                </ActionLink>
                                <Link to="/login">返回登录</Link>
                            </TipsGroup>
                        </StyledForm>
                    </>
                )}
            </Container>
        </Wrapper>
    )
}

export default ForgetPasswordFeature

const SubTitle = styled.p`
    margin: 8px 0 0 0;
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
    text-align: center;
    max-width: 340px;

    span {
        font-weight: var(--font-weight-bold);
        color: var(--color-font-emphasis);
        word-break: break-all;
    }
`

const ErrorText = styled.p`
    color: var(--color-danger);
    font-size: var(--font-size-small);
    width: min(100%, 300px);
    margin: 12px auto 0;
    text-align: center;
    line-height: 1.4;
`

const StatusContainer = styled.div`
    margin: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;

    h3 {
        font-size: var(--font-size-large);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
        margin: 18px 0 0 0;
    }

    p {
        margin-top: 12px;
        font-size: var(--font-size-regular);
        color: var(--color-font-secondary);
    }
`

const TipsGroup = styled.div`
    display: flex;
    width: min(100%, 230px);
    margin-top: 32px;
    justify-content: space-between;
    align-items: center;

    a {
        display: inline-block;
        text-decoration: none;
        color: var(--color-font-secondary);
        font-size: var(--font-size-small);
    }
`

const ActionLink = styled.button`
    background: none;
    border: none;
    padding: 0;
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
    font-family: inherit;
    cursor: pointer;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`

const StyledButton = styled(Button)`
    width: min(100%, 300px);
    font-size: var(--font-size-small);
    padding: 8px 32px;
    margin-top: 28px;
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

const StyledOtpInput = styled(OtpInput)`
    width: min(100%, 300px);
    margin: 0 auto;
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

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 56px;
    width: min(100%, 728px);
    margin: 48px auto;
    flex: 1;
    justify-content: center;
    align-items: center;
`

const Container = styled.div`
    width: min(100%, 512px);
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    box-shadow: 0 0px 12px var(--color-shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const Title = styled.h2`
    position: relative;
    margin-top: 18px;
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
    display: inline-block;
    transition: all 0.2s ease;

    &:hover {
        transform: scale(1.03);
    }

    &::after {
        content: 'RESET';
        position: absolute;

        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);

        font-size: var(--font-size-2xlarge);
        font-weight: var(--font-weight-bold);

        background: var(--color-gradient-primary);
        background-clip: text;
        -webkit-text-fill-color: transparent;

        opacity: 0.1;
        pointer-events: none;
    }
`
