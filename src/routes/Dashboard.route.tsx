import DashLayout from '@layouts/Dash.layouts'
import LoginPage from '@pages/main/auth/Login.page'
import LandingPage from '@pages/main/Landing.page'

export const UserDashRoutes = [
    {
        path: '/dashboard',
        Component: DashLayout,
        children: [
            { index: true, Component: LandingPage },
            { path: 'login', Component: LoginPage }
        ]
    }
]
