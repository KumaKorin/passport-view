import styled from '@emotion/styled'

const Header = () => {
    return (
        <HeaderWrapper>
            <HeaderContainer>
                <HeaderLogo>
                    <span className="logo">MIAOMC</span> Passport Service
                </HeaderLogo>
                <HeaderItems>
                    <ul>
                        <li>主页</li>
                        <li>关于</li>
                        <li>控制台</li>
                    </ul>
                </HeaderItems>
            </HeaderContainer>
        </HeaderWrapper>
    )
}

export default Header

const HeaderWrapper = styled.div`
    user-select: none;
    height: 75px;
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
        font-size: var(--font-size-large);
        color: var(--color-font-black);
        font-weight: var(--font-weight-heavy);
        margin-right: 6px;
    }
`

const HeaderItems = styled.div`
    font-size: var(--font-size-regular);
    margin-left: auto;
    ul {
        display: flex;
        list-style: none;
        padding: 0;
        margin: 0;
        gap: 30px;
        li {
            :hover {
                cursor: pointer;
            }
            font-weight: var(--font-weight-normal);
        }
    }
`
