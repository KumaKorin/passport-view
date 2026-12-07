import { authCheckRequest } from '@apis/auth.api'
import { UserSessionProvider } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { DashContainer } from '@ui/Container.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import Footer from '@widgets/common/Footer.widget'
import DashHeader from '@widgets/dash/common/Header.dash.widget'
import { Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation, useOutlet } from 'react-router'

type AuthStage = 'checking' | 'authenticated' | 'unauthenticated'

const DashLayout = () => {
    const [authStage, setAuthStage] = useState<AuthStage>('checking')
    const location = useLocation()
    const outlet = useOutlet()

    useEffect(() => {
        let mounted = true

        const checkAuth = async () => {
            try {
                const res = await authCheckRequest()
                if (!mounted) return
                setAuthStage(res.success ? 'authenticated' : 'unauthenticated')
            } catch (error) {
                console.error('Auth check failed:', error)
                if (!mounted) return
                setAuthStage('unauthenticated')
            }
        }

        checkAuth()
        return () => {
            mounted = false
        }
    }, [])

    if (authStage === 'checking') {
        return (
            <MainLayoutWrapper>
                <HeaderPlaceholder>
                    <HeaderPlaceholderInner>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <SkeletonCircle $size="34px" $radius="8px" />
                            <SkeletonText $width="120px" $height="18px" />
                        </div>
                        <SkeletonCircle $size="32px" $radius="8px" />
                    </HeaderPlaceholderInner>
                </HeaderPlaceholder>
                <LayoutContainer>
                    <CheckingBody>
                        <SkeletonBox $height="120px" $radius="8px" />
                        <SkeletonBox $height="220px" $radius="8px" />
                    </CheckingBody>
                </LayoutContainer>
            </MainLayoutWrapper>
        )
    }

    if (authStage === 'unauthenticated') {
        return <Navigate to="/login" replace />
    }

    return (
        <UserSessionProvider>
            <MainLayoutWrapper>
                <DashHeader />
                <LayoutContainer>
                    <OutletWrapper key={location.pathname}>
                        <SoftReveal style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
                            <Suspense fallback={null}>{outlet}</Suspense>
                        </SoftReveal>
                    </OutletWrapper>
                </LayoutContainer>
                <FooterWrapper>
                    <Footer />
                </FooterWrapper>
            </MainLayoutWrapper>
        </UserSessionProvider>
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

const OutletWrapper = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`

const HeaderPlaceholder = styled.div`
    height: 64px;
    width: 100%;
    background-color: var(--color-header-bg);
    box-shadow: 0 4px 8px var(--color-shadow);
    display: flex;
    align-items: center;
    justify-content: center;
`

const HeaderPlaceholderInner = styled.div`
    width: 100%;
    max-width: 1600px;
    margin: 0 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
`

const CheckingBody = styled.div`
    margin: 32px;
    display: flex;
    flex-direction: column;
    gap: 24px;
`
