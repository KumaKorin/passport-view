import styled from '@emotion/styled'
import { useQueryObject } from '@hooks/useQueryObject'
import { FailedIcon, SuccessIcon } from '@ui/BigIcons.ui'
import { LinkButton } from '@ui/Button.ui'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useChallengePoW, useChallengeRequirement } from './useChallengeAPI'

const ChallengeFeatures = () => {
    const redirect = useNavigate()
    const params = useQueryObject()
    const returnUrl = params.redirect ? decodeURIComponent(params.redirect) : '/'
    const { stage: reqStage, required, ticket, difficulty, error: reqError } = useChallengeRequirement()
    const { stage: powStage, error: powError, start } = useChallengePoW()
    const [countdown, setCountdown] = useState(3)

    // Start PoW computation when challenge requirement is loaded and required
    useEffect(() => {
        if (reqStage === 'success' && required && ticket !== null && difficulty !== null && powStage === 'idle') {
            start(ticket, difficulty)
        }
    }, [reqStage, required, ticket, difficulty, powStage, start])

    // Auto-redirect when no challenge required
    useEffect(() => {
        if (reqStage === 'success' && !required) {
            const timer = setTimeout(() => {
                redirect(returnUrl, { replace: true })
            }, 2000)
            return () => clearTimeout(timer)
        }
    }, [reqStage, required, redirect, returnUrl])

    // Countdown after successful verification
    useEffect(() => {
        if (powStage === 'success') {
            const interval = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval)
                        redirect(returnUrl, { replace: true })
                        return 0
                    }
                    return prev - 1
                })
            }, 1000)
            return () => clearInterval(interval)
        }
    }, [powStage, redirect, returnUrl])

    // Loading — fetching challenge requirement
    if (reqStage === 'idle' || reqStage === 'loading') {
        return (
            <Wrapper>
                <Container>
                    <Description>正在获取验证信息</Description>
                    <ComputingTitle>请稍候...</ComputingTitle>
                </Container>
            </Wrapper>
        )
    }

    // Requirement fetch error
    if (reqStage === 'error') {
        return (
            <Wrapper>
                <Container>
                    {FailedIcon({ bg: 'red', size: 82 })}
                    <Title>获取挑战失败</Title>
                    <Description>{reqError || '请稍后再试'}</Description>
                    <StyledLinkButton variant="secondary" to="/">
                        返回首页
                    </StyledLinkButton>
                </Container>
            </Wrapper>
        )
    }

    // No challenge required — pass directly
    if (!required) {
        return (
            <Wrapper>
                <Container>
                    {SuccessIcon({ bg: 'green', size: 82 })}
                    <Title>无需验证，正在跳转</Title>
                    <StyledLinkButton variant="secondary" to={returnUrl}>
                        如无跳转请点击此处
                    </StyledLinkButton>
                </Container>
            </Wrapper>
        )
    }

    // PoW computing or submitting
    if (powStage === 'computing' || powStage === 'submitting') {
        return (
            <Wrapper>
                <Container>
                    <Description>人机验证</Description>
                    <ComputingTitle>
                        {powStage === 'computing' ? '正在计算验证挑战...' : '正在提交验证结果...'}
                    </ComputingTitle>
                    <DifficultyBadge>难度：{difficulty}</DifficultyBadge>
                </Container>
            </Wrapper>
        )
    }

    // PoW success
    if (powStage === 'success') {
        return (
            <Wrapper>
                <Container>
                    {SuccessIcon({ bg: 'green', size: 82 })}
                    <Title>验证成功</Title>
                    <Description>{countdown > 0 ? `${countdown} 秒后自动跳转` : '正在跳转...'}</Description>
                    <StyledLinkButton variant="secondary" to={returnUrl}>
                        如无跳转请点击此处
                    </StyledLinkButton>
                </Container>
            </Wrapper>
        )
    }

    // PoW error
    if (powStage === 'error') {
        return (
            <Wrapper>
                <Container>
                    {FailedIcon({ bg: 'red', size: 82 })}
                    <Title>验证失败</Title>
                    <Description>{powError || '请稍后再试'}</Description>
                    <StyledLinkButton variant="secondary" to="/">
                        返回首页
                    </StyledLinkButton>
                </Container>
            </Wrapper>
        )
    }

    // Default idle state
    return (
        <Wrapper>
            <Container>
                <Description>人机验证</Description>
                <ComputingTitle>正在准备验证...</ComputingTitle>
            </Container>
        </Wrapper>
    )
}

export default ChallengeFeatures

const Wrapper = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex: 1;
`

const Container = styled.div`
    width: min(100%, 1200px);
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
`

const ComputingTitle = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    user-select: none;
    margin-top: 0px;

    background: linear-gradient(
        45deg,
        var(--color-primary-500) 0%,
        var(--color-primary-500) 35%,
        var(--color-primary-700) 50%,
        var(--color-primary-500) 65%,
        var(--color-primary-500) 100%
    );

    background-size: 300% 100%;
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    color: transparent;

    animation: shimmer 1.8s infinite ease-in-out;

    @keyframes shimmer {
        0% {
            background-position: 100% center;
        }
        100% {
            background-position: 0% center;
        }
    }
`

const Description = styled.p`
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-regular);
    margin-top: 0px;
    margin-bottom: 32px;
    user-select: none;
`

const Title = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin-top: 32px;
    user-select: none;
`

const DifficultyBadge = styled.span`
    display: inline-block;
    margin-top: 16px;
    padding: 4px 16px;
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-secondary);
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-border);
    border-radius: 999px;
    user-select: none;
`

const StyledLinkButton = styled(LinkButton)`
    margin-top: 16px;
    width: min(100%, 260px);
    padding: 8px 14px;
    font-size: var(--font-size-regular);
`
