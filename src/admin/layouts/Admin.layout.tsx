import AdminHeader from '@admin/widgets/AdminHeader.widget'
import { authCheckRequest } from '@apis/auth.api'
import { UserSessionProvider, useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import Footer from '@widgets/common/Footer.widget'
import AccessDeniedWidget from '@widgets/dash/common/AccessDenied.dash.widget'
import { Suspense, useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router'

const MAIN_LOGIN_URL = import.meta.env.VITE_MAIN_LOGIN_URL || '/login'
const MAIN_DASHBOARD_URL = import.meta.env.VITE_MAIN_DASHBOARD_URL || '/dashboard'

type AuthStage = 'checking' | 'authenticated' | 'unauthenticated'

const AdminGuardedContent = () => {
    const { user, isPrimary, loading, error } = useUserSession()
    const location = useLocation()
    const outlet = useOutlet()

    if (loading) {
        return (
            <LoadingWrap>
                <SkeletonBox $height="52px" $radius="10px" />
                <SkeletonBox $height="320px" $radius="12px" />
                <SkeletonBox $height="320px" $radius="12px" />
            </LoadingWrap>
        )
    }

    if (error || !user) {
        return (
            <CenterNotice>
                <StopIcon bg="gray" />
                <h2>无法加载管理员会话</h2>
                <p>{error || '请确认您的登录状态有效后重试。'}</p>
                <NoticeActions>
                    <Button variant="primary" onClick={() => window.location.reload()}>
                        重新加载
                    </Button>
                    <Button variant="ghost" onClick={() => (window.location.href = MAIN_LOGIN_URL)}>
                        前往登录
                    </Button>
                </NoticeActions>
            </CenterNotice>
        )
    }

    const isAdmin = user.global_role === 'staff' || user.global_role === 'owner'
    if (!isAdmin) {
        return (
            <CenterNotice>
                <StopIcon bg="red" />
                <h2>无访问权限</h2>
                <p>当前账号不具备 Passport 管理后台权限（仅限 Staff / Owner）。</p>
                <NoticeActions>
                    <Button variant="primary" onClick={() => (window.location.href = MAIN_DASHBOARD_URL)}>
                        返回用户控制台
                    </Button>
                </NoticeActions>
            </CenterNotice>
        )
    }

    if (!isPrimary) {
        return <AccessDeniedWidget />
    }

    return (
        <OutletWrap key={location.pathname}>
            <SoftReveal style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
                <Suspense fallback={null}>{outlet}</Suspense>
            </SoftReveal>
        </OutletWrap>
    )
}

const AdminLayout = () => {
    const [authStage, setAuthStage] = useState<AuthStage>('checking')

    useEffect(() => {
        let mounted = true
        const verify = async () => {
            try {
                const res = await authCheckRequest()
                if (!mounted) return
                if (res.success && res.data?.is_login) {
                    setAuthStage('authenticated')
                } else {
                    setAuthStage('unauthenticated')
                    window.location.href = MAIN_LOGIN_URL
                }
            } catch {
                if (!mounted) return
                setAuthStage('unauthenticated')
                window.location.href = MAIN_LOGIN_URL
            }
        }
        verify()
        return () => {
            mounted = false
        }
    }, [])

    if (authStage !== 'authenticated') {
        return (
            <PageShell>
                <HeaderSkeleton>
                    <HeaderSkeletonInner>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <SkeletonText $width="160px" $height="22px" />
                            <SkeletonBox $width="54px" $height="22px" $radius="4px" />
                        </div>
                        <SkeletonCircle $size="30px" $radius="6px" />
                    </HeaderSkeletonInner>
                </HeaderSkeleton>
                <LoadingWrap>
                    <SkeletonBox $height="120px" $radius="12px" />
                    <SkeletonBox $height="260px" $radius="12px" />
                </LoadingWrap>
            </PageShell>
        )
    }

    return (
        <UserSessionProvider>
            <PageShell>
                <AdminHeader />
                <MainBody>
                    <AdminGuardedContent />
                </MainBody>
                <FooterSlot>
                    <Footer />
                </FooterSlot>
            </PageShell>
        </UserSessionProvider>
    )
}

export default AdminLayout

const PageShell = styled.div`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    background-color: #e7e7eb;
`

const MainBody = styled.main`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`

const OutletWrap = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`

const FooterSlot = styled.div`
    margin-top: auto;
`

const HeaderSkeleton = styled.div`
    height: 74px;
    width: 100%;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    display: flex;
    align-items: center;
    justify-content: center;
`

const HeaderSkeletonInner = styled.div`
    width: 100%;
    max-width: 1920px;
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
`

const LoadingWrap = styled.div`
    width: 100%;
    max-width: 1440px;
    margin: 36px auto;
    padding: 0 28px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 20px;
`

const CenterNotice = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 48px 24px;

    h2 {
        margin: 24px 0 10px;
        font-size: 26px;
        font-weight: 700;
        color: #27272a;
    }

    p {
        margin: 0 0 24px;
        font-size: 15px;
        color: #6c6c75;
    }
`

const NoticeActions = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`
