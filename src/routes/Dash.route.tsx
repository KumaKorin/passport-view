import OverviewFeature from '@features/dash/overview/Overview.dash.feature'
import ProfileFeature from '@features/dash/profile/Profile.dash.feature'
import DashLayout from '@layouts/Dash.layouts'
import { Navigate } from 'react-router'

export const UserDashRoutes = [
    {
        path: '/dashboard',
        Component: DashLayout,
        children: [
            { index: true, element: <Navigate to="overview" replace /> },
            { path: 'overview', Component: OverviewFeature },
            { path: 'profile', Component: ProfileFeature }
        ]
    }
]
