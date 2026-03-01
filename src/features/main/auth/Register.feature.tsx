import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { Link } from 'react-router'

const RegisterFeature = () => {
    return (
        <Wrapper>
            <Container>
                <Title>账户注册</Title>
                <Contents>
                    <TipArea>
                        <h3>当前未开启Web注册通道</h3>
                        <p>
                            请在游戏服务器中获取注册URL注册 或 <Link to="/login">返回登陆</Link>
                        </p>
                    </TipArea>
                    <StyledButton variant="disabled" disabled>
                        注册账户
                    </StyledButton>
                </Contents>
            </Container>
        </Wrapper>
    )
}

export default RegisterFeature

const StyledButton = styled(Button)`
    margin-top: 42px;
    cursor: not-allowed;
    padding: 8px 32px;
    font-size: var(--font-size-small);

    :hover {
        transform: none;
        box-shadow: none;
    }
`

const TipArea = styled.div`
    h3 {
        font-size: var(--font-size-large);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
        text-align: center;
        margin-bottom: 18px;
    }
    p {
        text-align: center;
        margin-top: 8px;
        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
        a {
            color: var(--color-font-regular);
            text-decoration: underline;
        }
    }
`

const Contents = styled.div`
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
    gap: 16px;
    width: 100%;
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
