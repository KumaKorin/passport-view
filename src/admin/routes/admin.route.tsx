import AdminLayout from '@admin/layouts/Admin.layout'
import AuditsSecurityPage from '@admin/pages/AuditsSecurity.page'
import OpenPlatformPage from '@admin/pages/OpenPlatform.page'
import OverviewPage from '@admin/pages/Overview.page'
import SiteOptionsPage from '@admin/pages/SiteOptions.page'
import UsersIdentitiesPage from '@admin/pages/UsersIdentities.page'
import styled from '@emotion/styled'
import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { useEffect } from 'react'
import { createBrowserRouter, isRouteErrorResponse, Navigate, useRouteError } from 'react-router'

const MAIN_LOGIN_URL = import.meta.env.VITE_MAIN_LOGIN_URL || '/login'

const MainLoginRedirect = () => {
    useEffect(() => {
        window.location.href = MAIN_LOGIN_URL
    }, [])
    return null
}

const AdminErrorBoundary = () => {
    const error = useRouteError()
    const message = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
          ? error.message
          : '页面渲染出现异常，请刷新后重试。'

    return (
        <ErrorShell>
            <StopIcon bg="red" />
            <h2>后台页面加载异常</h2>
            <p>{message}</p>
            <ErrorActions>
                <Button variant="primary" onClick={() => window.location.reload()}>
                    刷新页面
                </Button>
                <Button variant="ghost" onClick={() => (window.location.href = import.meta.env.BASE_URL)}>
                    返回概览
                </Button>
            </ErrorActions>
        </ErrorShell>
    )
}

const rawBasename = import.meta.env.BASE_URL.replace(/\/$/, '')

export const adminRouter = createBrowserRouter(
    [
        {
            path: '/login',
            Component: MainLoginRedirect
        },
        {
            path: '/',
            Component: AdminLayout,
            errorElement: <AdminErrorBoundary />,
            children: [
                { index: true, element: <Navigate to="overview" replace /> },
                { path: 'overview', Component: OverviewPage },
                { path: 'users', Component: UsersIdentitiesPage },
                { path: 'apps', Component: OpenPlatformPage },
                { path: 'audits', Component: AuditsSecurityPage },
                { path: 'site-options', Component: SiteOptionsPage },
                { path: '*', element: <Navigate to="overview" replace /> }
            ]
        }
    ],
    rawBasename ? { basename: rawBasename } : undefined
)

const ErrorShell = styled.div`
    min-height: 100svh;
    background: #e7e7eb;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px;
    text-align: center;
    box-sizing: border-box;

    h2 {
        margin: 24px 0 10px;
        font-size: 24px;
        font-weight: 700;
        color: #27272a;
    }

    p {
        margin: 0 0 24px;
        font-size: 14px;
        color: #6c6c75;
        max-width: 520px;
        word-break: break-word;
    }
`

const ErrorActions = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`
