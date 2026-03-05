import styled from '@emotion/styled'
import { RegisterToBindPhaseElement } from '@features/main/verifier/bind/register/phaseElements'
import { SuccessIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import Stepper from '@widgets/common/Stepper.widget'
import { useState } from 'react'

//TODO 抽离submit事件到单独函数

const RegisterToBindFeature = () => {
    const phases = ['fill', 'verify', 'complete'] as const
    const [currentPhase, setCurrentPhase] = useState<(typeof phases)[number]>('fill')

    return (
        <Wrapper>
            <Stepper
                steps={[
                    { title: '选择绑定模式', description: '选择绑定模式' },
                    { title: '填写账户信息', description: '填写信息来注册您的账户' },
                    { title: '验证邮箱', description: '验证您的邮箱地址' },
                    { title: '完成绑定', description: '完成绑定过程' }
                ]}
                current={phases.indexOf(currentPhase) + 1}
                shimmer={true}
                currentError={false}
                style={{ userSelect: 'none' }}
            />
            <Container>
                {currentPhase === 'complete' ? (
                    <>
                        <StatusContainer>
                            {SuccessIcon({ bg: 'green', size: 72 })}
                            <h3>绑定完成</h3>
                            <p>
                                身份 <span>XXX</span> 已经成功绑定至您的账户
                            </p>
                            <StyledBtn variant="safe">前往我的账户</StyledBtn>
                        </StatusContainer>
                    </>
                ) : (
                    <>
                        <Title>注册并绑定</Title>
                        <CurrentPlayerTip>
                            正在处理身份 <span>XXX</span> 的绑定
                        </CurrentPlayerTip>
                        <RegisterToBindPhaseElement
                            currentPhase={currentPhase}
                            buttonActions={() => {
                                if (currentPhase === 'fill') {
                                    setCurrentPhase('verify')
                                } else if (currentPhase === 'verify') {
                                    setCurrentPhase('complete')
                                }
                            }}
                        />
                    </>
                )}
            </Container>
        </Wrapper>
    )
}

export default RegisterToBindFeature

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
        content: 'REGISTER';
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
