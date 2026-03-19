import styled from '@emotion/styled'
import { FailedIcon, SuccessIcon, SwapIcon } from '@ui/BigIcons.ui'
import { Button, LinkButton } from '@ui/Button.ui'
import TipsWidget from '@widgets/common/Tips.widget'
import { type JSX, useState } from 'react'

//TODO 抽离submit事件到单独函数

const VerifierFeatures = () => {
    const verifyingElement = (
        <>
            <Description>请稍等片刻</Description>
            <VerifyingTitle>自动系统正在验证您的请求</VerifyingTitle>
        </>
    )

    const successElement = (
        <>
            {SuccessIcon({ bg: 'green', size: 82 })}
            <Title>验证成功，正在执行跳转</Title>
            <StyledLinkButton variant="secondary" to="/">
                如无跳转请点击此处
            </StyledLinkButton>
        </>
    )

    const failedElement = (
        <>
            {FailedIcon({ bg: 'red', size: 82 })}
            <Title>验证失败，请重试</Title>
            <StyledLinkButton variant="secondary" to="/">
                返回首页
            </StyledLinkButton>
        </>
    )

    const exchangeElement = (
        <>
            {SwapIcon({ bg: 'gray', size: 82 })}
            <Title>本地账户冲突</Title>
            <Description>
                当前会话登录为 <span>XXX</span>，是否将登录切换至 <span>XXX</span>?
            </Description>
            <ButtonWrapper>
                <StyledButton variant="secondary">不切换登录</StyledButton>
                <StyledButton variant="secondary">切换登录</StyledButton>
            </ButtonWrapper>
        </>
    )

    const States = ['verifying', 'success', 'failed', 'exchange'] as const
    const [currentClicks, setCurrentClicks] = useState(1)
    const [currentElement, setCurrentElement] = useState<JSX.Element>(verifyingElement)

    return (
        <>
            {States[(currentClicks % States.length) + 3] === 'exchange' ? (
                <TipsWidget
                    float={true}
                    message="若选择切换会话，旧会话将会被作废；若选择不切换或不进行切换操作，则新会话将会被作废。"
                    style={{ top: '78px' }}
                />
            ) : null}

            <Wrapper>
                <Container>{currentElement}</Container>
                <span
                    style={{ color: 'var(--color-font-secondary)', marginTop: '24px' }}
                    onClick={() => {
                        setCurrentClicks((c) => c + 1)
                        const nextState = States[currentClicks % States.length]
                        setCurrentElement(
                            {
                                verifying: verifyingElement,
                                success: successElement,
                                failed: failedElement,
                                exchange: exchangeElement
                            }[nextState]
                        )
                    }}
                >
                    切换页面状态
                </span>
            </Wrapper>
        </>
    )
}

export default VerifierFeatures

const ButtonWrapper = styled.div`
    display: flex;
    gap: 12px;
    width: min(100%, 420px);
    justify-content: space-between;
`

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

const VerifyingTitle = styled.h2`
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
    span {
        font-weight: var(--font-weight-bold);
    }
`

const Title = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin-top: 32px;
    user-select: none;
`

const StyledButton = styled(Button)`
    margin-top: 16px;
    width: min(100%, 260px);
    padding: 8px 14px;
    font-size: var(--font-size-regular);
`

const StyledLinkButton = styled(LinkButton)`
    margin-top: 16px;
    width: min(100%, 260px);
    padding: 8px 14px;
    font-size: var(--font-size-regular);
`
