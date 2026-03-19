import styled from '@emotion/styled'
import { DashContainer } from '@ui/Container.ui'
import Footer from '@widgets/common/Footer.widget'
import DashHeader from '@widgets/dash/common/Header.dash.widget'
import { Outlet } from 'react-router'

const DashLayout = () => {
    return (
        <MainLayoutWrapper>
            <DashHeader />
            <LayoutContainer>
                <Outlet />
            </LayoutContainer>
            <FooterWrapper>
                <Footer />
            </FooterWrapper>
        </MainLayoutWrapper>
    )
}

export default DashLayout

const MainLayoutWrapper = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    background-color: var(--dash-bg);
`

const FooterWrapper = styled.div`
    margin-top: auto;
`

const LayoutContainer = styled(DashContainer)`
    flex: 1;
    display: flex;
    flex-direction: column;

    & > * {
        width: 100%;
    }
`
