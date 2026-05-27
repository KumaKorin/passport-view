import styled from '@emotion/styled'
import { LoginToBindPhaseElement } from '@features/main/bind/login/PhaseElements'
import { readStorage } from '@hooks/useStorage'
import { SuccessIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import Stepper from '@widgets/common/Stepper.widget'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

//TODO 抽离submit事件到单独函数

const phases = ['login', 'complete'] as const

const steps = [
    { title: '选择绑定模式', description: '选择绑定模式' },
    { title: '登陆并绑定', description: '登陆您的账户并完成身份绑定' },
    { title: '完成绑定', description: '完成绑定过程' }
]

const LoginToBindFeature = () => {
    const navigate = useNavigate()
    const [currentError] = useState<boolean>(false)
    const [currentPhase, setCurrentPhase] = useState<(typeof phases)[number]>('login')
    const bindContext = readStorage('playerBindInfo')

    useEffect(() => {
        if (!bindContext) {
            navigate('/')
        }
    }, [bindContext, navigate])

    if (!bindContext) return null

    if (currentError) {
        return (
            <Wrapper>
                <Stepper steps={steps} current={phases.indexOf(currentPhase) + 1} shimmer currentError={true} />
                <Container>
                    <StatusContainer>
                        {SuccessIcon({ bg: 'red', size: 72 })}
                        <h3>绑定失败</h3>
                        <p>
                            身份 <span>{bindContext.playerName}</span> 绑定失败，请重试
                        </p>
                        <StyledBtn variant="secondary" onClick={() => navigate('/')}>
                            返回首页
                        </StyledBtn>
                    </StatusContainer>
                </Container>
            </Wrapper>
        )
    }

    if (currentPhase === 'complete') {
        setTimeout(() => {
            navigate('/dashboard')
        }, 3000)

        return (
            <Wrapper>
                <Stepper steps={steps} current={phases.indexOf(currentPhase) + 1} shimmer currentError={false} />
                <Container>
                    <StatusContainer>
                        {SuccessIcon({ bg: 'green', size: 72 })}
                        <h3>绑定完成</h3>
                        <p>
                            身份 <span>{bindContext.playerName}</span> 已经成功绑定至您的账户
                        </p>
                        <StyledBtn variant="safe" onClick={() => navigate('/dashboard')}>
                            前往我的账户
                        </StyledBtn>
                    </StatusContainer>
                </Container>
            </Wrapper>
        )
    }

    const handleNext = () => {
        if (currentPhase === 'login') setCurrentPhase('complete')
    }

    return (
        <Wrapper>
            <Stepper steps={steps} current={phases.indexOf(currentPhase) + 1} shimmer currentError={false} />
            <Container>
                <Title>登录并绑定</Title>
                <CurrentPlayerTip>
                    正在处理身份 <span>{bindContext.playerName}</span> 的绑定
                </CurrentPlayerTip>
                <LoginToBindPhaseElement buttonActions={handleNext} />
            </Container>
        </Wrapper>
    )
}

export default LoginToBindFeature

const StatusContainer = styled.div`
    margin: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;

    h3 {
        font-size: var(--font-size-large);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
        margin: 0px;
        margin-top: 18px;
    }
    p {
        margin-top: 16px;
        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
        span {
            font-weight: var(--font-weight-bold);
        }
    }
`

const CurrentPlayerTip = styled.p`
    margin: 8px 0 0 0;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    span {
        font-weight: var(--font-weight-bold);
        color: var(--color-font-emphasis);
    }
`

const StyledBtn = styled(Button)`
    width: min(100%, 300px);
    font-size: var(--font-size-small);
    padding: 8px 32px;
    margin-top: 32px;
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 72px;
    width: min(100%, 728px);
    margin: 72px auto;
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
        content: 'LOGIN';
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
