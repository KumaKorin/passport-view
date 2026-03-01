import styled from '@emotion/styled'
import { Container } from '@ui/Container.ui'
import Footer from '@widgets/common/Footer.widget'
import Header from '@widgets/common/Header.widget'
import type { ReactNode } from 'react'

interface MainLayoutProps {
    children?: ReactNode
}

const MainLayout = ({ children }: MainLayoutProps) => {
    return (
        <MainLayoutWrapper>
            <Header />
            <LayoutContainer>{children}</LayoutContainer>
            <FooterWrapper>
                <Footer />
            </FooterWrapper>
        </MainLayoutWrapper>
    )
}

export default MainLayout

const MainLayoutWrapper = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
`

const FooterWrapper = styled.div`
    margin-top: auto;
`

const LayoutContainer = styled(Container)`
    flex: 1;
    display: flex;
    flex-direction: column;

    & > * {
        width: 100%;
    }
`
