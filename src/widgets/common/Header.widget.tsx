import { useSiteConfig } from '@context/SiteConfig.context'
import styled from '@emotion/styled'
import { useScrollThreshold } from '@hooks/useScrollThreshold'
import { SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'

const Header = () => {
    const navigate = useNavigate()
    const isScrolled = useScrollThreshold(10)
    const { config, loaded } = useSiteConfig()
    const customTitle = config.brand.title.trim()
    const logoUrl = config.brand.logo_url.trim()
    const isDefaultTitle = !customTitle || customTitle === 'MIAOMC Passport'
    const [logoFailed, setLogoFailed] = useState(false)

    useEffect(() => {
        setLogoFailed(false)
    }, [logoUrl])

    return (
        <HeaderWrapper className={isScrolled ? 'scrolled' : ''}>
            <HeaderContainer>
                <HeaderLogo onClick={() => navigate('/')}>
                    {!loaded ? (
                        <SkeletonText $width="160px" $height="22px" />
                    ) : (
                        <SoftReveal style={{ display: 'flex', alignItems: 'center' }}>
                            {logoUrl && !logoFailed && (
                                <img
                                    className="brand-icon"
                                    src={logoUrl}
                                    alt={customTitle || 'MIAOMC Passport'}
                                    onError={() => setLogoFailed(true)}
                                />
                            )}
                            {isDefaultTitle ? (
                                <>
                                    <span className="logo">MIAOMC</span> Passport Service
                                </>
                            ) : (
                                <span className="logo">{customTitle}</span>
                            )}
                        </SoftReveal>
                    )}
                </HeaderLogo>
                <HeaderItemContainer>
                    <ItemWrapper>
                        <div>
                            <HeaderItems to="./">主页</HeaderItems>
                        </div>
                        <div>
                            <HeaderItems to="./about">关于</HeaderItems>
                        </div>
                        <div>
                            <HeaderItems to="./login">控制台</HeaderItems>
                        </div>
                    </ItemWrapper>
                </HeaderItemContainer>
            </HeaderContainer>
        </HeaderWrapper>
    )
}

export default Header

const HeaderWrapper = styled.div`
    user-select: none;
    height: 64px;
    width: 100%;
    background-color: var(--color-header-bg);
    display: flex;
    align-items: center;
    box-shadow: 0 4px 8px var(--color-shadow);
    justify-content: center;
    position: sticky;
    top: 0;
    z-index: 1000;
    transition: all 0.3s ease;

    &.scrolled {
        background-color: rgba(255, 255, 255, 0.7);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
`

// To prevent content from jumping when header is fixed, you might want a placeholder or add padding to layout.
// In this case, just adding fixed to HeaderWrapper.
const HeaderContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1200px;
    margin: 0 18px;
`

const HeaderLogo = styled.div`
    display: flex;
    align-items: center;
    cursor: pointer;
    font-size: var(--font-size-regular);
    color: var(--color-font-secondary);

    .brand-icon {
        width: 28px;
        height: 28px;
        border-radius: 6px;
        object-fit: cover;
        margin-right: 8px;
    }

    .logo {
        font-size: var(--font-size-xmedium);
        color: var(--color-font-black);
        font-weight: var(--font-weight-bold);
        margin-right: 6px;
    }
`

const ItemWrapper = styled.div`
    display: flex;
    gap: 24px;
`

const HeaderItems = styled(NavLink)`
    text-decoration: none;
    font-size: var(--font-size-regular);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-regular);
    transition: all 0.6s ease;

    :hover {
        cursor: pointer;
        color: var(--color-font-emphasis);
    }

    &.active {
        color: var(--color-font-emphasis);
    }
`

const HeaderItemContainer = styled.div`
    font-size: var(--font-size-regular);

    margin-left: auto;
`
