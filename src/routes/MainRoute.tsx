import LoginPage from '@pages/main/auth/Login.page'
import LandingPage from '@pages/main/Landing.page'
import NotfoundPage from '@pages/main/Notfound.page'
import { createBrowserRouter } from 'react-router'

export const appRouter = createBrowserRouter([
    { path: '/', Component: LandingPage },
    { path: '/login', Component: LoginPage },
    { path: '*', Component: NotfoundPage }
])
