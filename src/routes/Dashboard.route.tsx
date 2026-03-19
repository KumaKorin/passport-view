import OverviewFeature from '@features/dash/overview/Overview.dash.feature'
import DashLayout from '@layouts/Dash.layouts'
import LoginPage from '@pages/main/auth/Login.page'
import { Navigate } from 'react-router'

export const UserDashRoutes = [
    {
        path: '/dashboard',
        Component: DashLayout,
        children: [
            { index: true, element: <Navigate to="overview" replace /> },
            { path: 'overview', Component: OverviewFeature },
            { path: 'profile', Component: LoginPage }
        ]
    }
]
