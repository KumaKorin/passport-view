import styled from '@emotion/styled'

const Footer = () => {
    const currentYear = new Date().getFullYear()
    return (
        <FooterWrapper>
            <FooterContainer>
                <FooterCopyright>Copyright © 2019 - {currentYear} MIAOMC. All rights reserved.</FooterCopyright>
                <FooterBeian>浙ICP备19036290号-1</FooterBeian>
            </FooterContainer>
        </FooterWrapper>
    )
}

export default Footer

const FooterWrapper = styled.footer`
    user-select: none;
    height: 50px;
    width: 100%;
    background-color: var(--color-footer-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 -2px 8px var(--color-shadow);
`
const FooterContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1200px;
    margin: 0 18px;
`

const FooterCopyright = styled.p`
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
`
const FooterBeian = styled.p`
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
    margin-left: auto;
`
