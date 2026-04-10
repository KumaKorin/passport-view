import styled from '@emotion/styled'
import { readStorage } from '@hooks/useStorage'
import { Button } from '@ui/Button.ui'
import { useEffect, useState } from 'react'
import { FaLink, FaUserPlus } from 'react-icons/fa6'
import { useNavigate } from 'react-router'

const PlayerBindFeature = () => {
    const [currentBindType, setCurrentBindType] = useState<'register' | 'login' | null>(null)
    const navigate = useNavigate()
    const currentContext = readStorage<{ playerName: string }>('playerBindInfo')

    useEffect(() => {
        if (!currentContext) {
            navigate('/')
        }
    }, [currentContext, navigate])

    if (!currentContext) return null

    return (
        <Wrapper>
            <Container>
                <Title>玩家绑定</Title>
                <TipText>
                    正在处理身份 <span>{currentContext.playerName}</span> 的绑定方式
                </TipText>
                <BindTypeButton
                    onClick={() => {
                        setCurrentBindType('register')
                    }}
                    className={currentBindType === 'register' ? 'selected' : ''}
                >
                    <FaUserPlus />
                    <span>注册</span>并绑定为<span>主要身份</span>
                </BindTypeButton>

                <p style={{ color: 'var(--color-font-secondary)', fontSize: 'var(--font-size-small)' }}>—— OR ——</p>

                <BindTypeButton
                    onClick={() => {
                        setCurrentBindType('login')
                    }}
                    className={currentBindType === 'login' ? 'selected' : ''}
                >
                    <FaLink />
                    <span>登录</span>并绑定为<span>次要身份</span>
                </BindTypeButton>
                <StyledButton
                    variant={currentBindType ? 'primary' : 'disabled'}
                    disabled={!currentBindType}
                    onClick={() => {
                        navigate(currentBindType === 'register' ? 'register' : 'login')
                    }}
                >
                    下一步
                </StyledButton>
            </Container>
        </Wrapper>
    )
}

export default PlayerBindFeature

const BindTypeButton = styled.button`
    width: min(100%, 360px);
    padding: 18px 16px;
    background-color: var(--btn-secondary-bg);
    border: 1px solid var(--btn-secondary-border);
    border-radius: 8px;
    align-items: center;
    vertical-align: middle;

    font-size: var(--font-size-medium);
    color: var(--btn-secondary-text);

    transition: all 0.2s ease;

    cursor: pointer;

    svg {
        vertical-align: middle;
        font-size: 24px;
        margin-right: 12px;
    }

    span {
        color: var(--color-font-emphasis);
        font-weight: var(--font-weight-bold);
    }

    :hover {
        box-shadow: 0 4px 12px var(--color-shadow);
    }

    &.selected {
        border-color: var(--color-emphasis);
        box-shadow: 0 4px 12px var(--color-shadow);
        background-color: var(--color-primary-selected);
    }
`

const StyledButton = styled(Button)`
    margin-top: 42px;
    margin-bottom: 18px;
    padding: 8px 32px;
    font-size: var(--font-size-small);

    :hover {
        transform: none;
        box-shadow: none;
    }
`

const TipText = styled.p`
    font-size: var(--font-size-medium);
    color: var(--color-font-regular);
    user-select: none;
    margin-bottom: 32px;

    span {
        color: var(--color-font-emphasis);
        font-weight: var(--font-weight-bold);
    }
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
    margin-bottom: 8px;

    &:hover {
        transform: scale(1.03);
    }

    &::after {
        content: 'PLAYERBIND';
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
