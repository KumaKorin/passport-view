import styled from '@emotion/styled'
import { LinkButton } from '@ui/Button.ui'

const LandingHero = () => {
    return (
        <LandingHeroWrapper>
            <LandingHeroContent>
                <LandingHeroSubtitle>一个账号即可访问</LandingHeroSubtitle>
                <LandingHeroTitle>所有 MIAOMC 服务</LandingHeroTitle>
                <LandingHeroDescription>
                    安全，可信的 MIAOMC 统一鉴权服务，使用统一控制台来管理您的身份。
                </LandingHeroDescription>
                <ButtonGroup>
                    <LinkButton variant="gradient" to="/dashboard">
                        开始使用
                    </LinkButton>
                    <LinkButton variant="secondary" to="/about">
                        关于服务
                    </LinkButton>
                </ButtonGroup>
            </LandingHeroContent>
        </LandingHeroWrapper>
    )
}

export default LandingHero

const LandingHeroWrapper = styled.section`
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    flex: 1;
`

const LandingHeroContent = styled.div`
    align-items: center;
    text-align: center;
    width: 100%;
`

const LandingHeroSubtitle = styled.p`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-heavy);
    color: var(--color-font-black);
    margin: 0;
`

const LandingHeroTitle = styled.h1`
    font-size: var(--font-size-2xlarge);
    font-weight: var(--font-weight-heavy);
    margin-top: 8px;
    margin-bottom: 16px;
    background: var(--color-gradient-primary);
    background-clip: text;
    -webkit-text-fill-color: transparent;
`

const LandingHeroDescription = styled.p`
    margin-top: 0;
    font-size: var(--font-size-large);
    color: var(--color-font-secondary);
`

const ButtonGroup = styled.div`
    margin-top: 32px;
    display: flex;
    gap: 72px;
    justify-content: center;
`
