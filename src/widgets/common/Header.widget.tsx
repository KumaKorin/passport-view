import styled from '@emotion/styled'
import { NavLink } from 'react-router'

const Header = () => {
    return (
        <HeaderWrapper>
            <HeaderContainer>
                <HeaderLogo>
                    <span className="logo">MIAOMC</span> Passport Service
                </HeaderLogo>
                <HeaderItemContainer>
                    <ItemWrapper>
                        <HeaderItems to="./">主页</HeaderItems>
                        <HeaderItems to="./about">关于</HeaderItems>
                        <HeaderItems to="./dashboard">控制台</HeaderItems>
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
`
const HeaderContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1200px;
    margin: 0 18px;
`

const HeaderLogo = styled.div`
    font-size: var(--font-size-regular);
    color: var(--color-font-secondary);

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
