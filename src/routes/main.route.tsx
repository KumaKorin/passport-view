import LoginPage from '@pages/main/auth/Login.page'
import RegisterPage from '@pages/main/auth/Register.page'
import LandingPage from '@pages/main/Landing.page'
import NotfoundPage from '@pages/main/Notfound.page'
import VerifierPage from '@pages/verifier/Verifier.page'
import { createBrowserRouter } from 'react-router'

const MainPageRoutes = [
    { path: '/', Component: LandingPage },
    { path: '/login', Component: LoginPage },
    { path: '/register', Component: RegisterPage },
    { path: '/verifier', Component: VerifierPage },
    { path: '*', Component: NotfoundPage }
]

export const appRouter = createBrowserRouter(MainPageRoutes)
