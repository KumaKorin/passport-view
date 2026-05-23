import DashLayout from '@layouts/Dash.layouts'
import OverviewPage from '@pages/dash/Overview.dash.page'
import ProfilePage from '@pages/dash/Profile.dash.page'
import UserSettingPage from '@pages/dash/UserSetting.dash.page'
import NotfoundPage from '@pages/main/Notfound.page'
import { Navigate } from 'react-router'

export const UserDashRoutes = [
    {
        path: '/dashboard',
        Component: DashLayout,
        children: [
            { index: true, element: <Navigate to="overview" replace /> },
            { path: 'overview', Component: OverviewPage },
            { path: 'profile', Component: ProfilePage },
            { path: 'usrSettings', Component: UserSettingPage },
            { path: '*', Component: NotfoundPage }
        ]
    }
]
