import { authCheckRequest } from '@apis/auth.api'
import styled from '@emotion/styled'
import { Container } from '@ui/Container.ui'
import Footer from '@widgets/common/Footer.widget'
import Header from '@widgets/common/Header.widget'
import { Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation, useOutlet } from 'react-router'

const MainLayout = () => {
    const location = useLocation()
    const outlet = useOutlet()
    const [authStage, setAuthStage] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking')

    useEffect(() => {
        let mounted = true
        const checkAuth = async () => {
            try {
                const res = await authCheckRequest()
                if (!mounted) return
                setAuthStage(res.success ? 'authenticated' : 'unauthenticated')
            } catch (error) {
                if (!mounted) return
                setAuthStage('unauthenticated')
                console.error('Auth check failed:', error)
            }
        }
        checkAuth()
        return () => {
            mounted = false
        }
    }, [location.pathname]) // Re-check on routing

    // Handle authenticated users visiting auth pages
    if (authStage === 'authenticated' && (location.pathname === '/login' || location.pathname === '/register')) {
        return <Navigate to="/dashboard" replace />
    }

    return (
        <MainLayoutWrapper>
            <Header />
            <LayoutContainer>
                <OutletWrapper key={location.pathname}>
                    <Suspense fallback={null}>{outlet}</Suspense>
                </OutletWrapper>
            </LayoutContainer>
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
    overflow-x: hidden;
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

const OutletWrapper = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`
