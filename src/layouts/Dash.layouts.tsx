import styled from '@emotion/styled'
import { DashContainer } from '@ui/Container.ui'
import { getCurrentSession } from '@utils/api/authAPI'
import Footer from '@widgets/common/Footer.widget'
import DashHeader from '@widgets/dash/common/Header.dash.widget'
import { AnimatePresence, motion } from 'framer-motion'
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
                const res = await getCurrentSession()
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
        return null
    }

    if (authStage === 'unauthenticated') {
        return <Navigate to="/login" replace />
    }

    return (
        <MainLayoutWrapper>
            <DashHeader />
            <LayoutContainer>
                <AnimatePresence mode="wait">
                    <AnimatedOutlet
                        key={location.pathname}
                        initial={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -15, scale: 0.98, filter: 'blur(4px)' }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Suspense fallback={null}>{outlet}</Suspense>
                    </AnimatedOutlet>
                </AnimatePresence>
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

const AnimatedOutlet = styled(motion.div)`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`
