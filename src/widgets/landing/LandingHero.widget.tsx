import { DEFAULT_SITE_CONFIGS, useSiteConfig } from '@context/SiteConfig.context'
import styled from '@emotion/styled'
import { LinkButton } from '@ui/Button.ui'
import { SkeletonBox, SoftReveal } from '@ui/Skeleton.ui'

const LandingHero = () => {
    const { config, loaded } = useSiteConfig()
    const heroSubtitle = config.landing.hero_subtitle.trim() || DEFAULT_SITE_CONFIGS.landing.hero_subtitle
    const heroTitle = config.landing.hero_title.trim() || DEFAULT_SITE_CONFIGS.landing.hero_title
    const heroDescription = config.landing.hero_description.trim() || DEFAULT_SITE_CONFIGS.landing.hero_description

    return (
        <LandingHeroWrapper>
            <BackgroundGlow>
                <div className="glow left" />
                <div className="glow right" />
            </BackgroundGlow>
            <LandingHeroContent>
                {!loaded ? (
                    <HeroSkeleton>
                        <SkeletonBox $width="240px" $height="34px" $radius="8px" />
                        <SkeletonBox $width="min(420px, 85%)" $height="56px" $radius="12px" />
                        <SkeletonDescGroup>
                            <SkeletonBox $width="min(460px, 90%)" $height="20px" $radius="6px" />
                            <SkeletonBox $width="min(380px, 75%)" $height="20px" $radius="6px" />
                        </SkeletonDescGroup>
                        <ButtonGroup>
                            <SkeletonBox $width="140px" $height="44px" $radius="8px" />
                            <SkeletonBox $width="140px" $height="44px" $radius="8px" />
                        </ButtonGroup>
                    </HeroSkeleton>
                ) : (
                    <SoftReveal>
                        <LandingHeroSubtitle>{heroSubtitle}</LandingHeroSubtitle>
                        <LandingHeroTitle>{heroTitle}</LandingHeroTitle>
                        <LandingHeroDescription>{heroDescription}</LandingHeroDescription>
                        <ButtonGroup>
                            <LinkButton variant="gradient" to="/login">
                                开始使用
                            </LinkButton>
                            <LinkButton variant="secondary" to="/about">
                                发现更多
                            </LinkButton>
                        </ButtonGroup>
                    </SoftReveal>
                )}
            </LandingHeroContent>
        </LandingHeroWrapper>
    )
}

export default LandingHero

const LandingHeroWrapper = styled.section`
    position: relative;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    flex: 1;
`

const BackgroundGlow = styled.div`
    position: absolute;
    top: 0;
    left: 50%;
    width: 100vw;
    height: 100%;
    transform: translateX(-50%);
    z-index: -1;
    pointer-events: none;

    .glow {
        position: absolute;
        width: 50vw;
        height: 50vw;
        max-width: 600px;
        max-height: 600px;
        border-radius: 50%;
        filter: blur(100px);
        opacity: 0.15;
    }

    .left {
        top: 10%;
        left: 10%;
        background: var(--color-primary-500);
    }

    .right {
        bottom: 10%;
        right: 10%;
        background: #8b5cf6;
    }
`

const LandingHeroContent = styled.div`
    align-items: center;
    text-align: center;
    width: 100%;
    max-width: 800px;
    z-index: 1;
    padding: 0 24px;
`

const HeroSkeleton = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
`

const SkeletonDescGroup = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
`

const LandingHeroSubtitle = styled.p`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0 0 8px 0;
`

const LandingHeroTitle = styled.h1`
    font-size: var(--font-size-2xlarge);
    font-weight: 800;
    margin-top: 0;
    margin-bottom: 24px;
    color: var(--color-font-black);
    line-height: 1.2;
    letter-spacing: -0.02em;

    background: var(--color-gradient-primary);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;

    @media (min-width: 768px) {
        font-size: 3.5rem;
    }
`

const LandingHeroDescription = styled.p`
    margin-top: 0;
    font-size: var(--font-size-xmedium);
    color: var(--color-font-secondary);
    line-height: 1.6;
    max-width: 600px;
    margin: 0 auto;
    white-space: pre-line;
`

const ButtonGroup = styled.div`
    margin-top: 40px;
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;

    a {
        min-width: 140px;
        justify-content: center;
    }
`
