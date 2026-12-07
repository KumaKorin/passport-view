import MainLayout from '@layouts/Main.layouts'
import ChallengePage from '@pages/challenge/Challenge.page'
import AboutPage from '@pages/main/About.page'
import ForgetPasswordPage from '@pages/main/auth/ForgetPassword.page'
import LoginPage from '@pages/main/auth/Login.page'
import RegisterPage from '@pages/main/auth/Register.page'
import AuthorizePage from '@pages/main/Authorize.page'
import LandingPage from '@pages/main/Landing.page'
import NotfoundPage from '@pages/main/Notfound.page'
import LoginToBindPage from '@pages/verifier/bind/LoginToBind.page'
import PlayerBindPage from '@pages/verifier/bind/PlayerBind.page'
import RegisterToBindPage from '@pages/verifier/bind/RegisterToBind.page'
import VerifierPage from '@pages/verifier/Verifier.page'

export const MainPageRoutes = [
    {
        path: '/',
        Component: MainLayout,
        children: [
            { index: true, Component: LandingPage },
            { path: '/about', Component: AboutPage },
            { path: '/login', Component: LoginPage },
            { path: '/register', Component: RegisterPage },
            { path: '/forget', Component: ForgetPasswordPage },
            { path: '/verifier', Component: VerifierPage },
            { path: '/bind', Component: PlayerBindPage },
            { path: '/bind/register', Component: RegisterToBindPage },
            { path: '/bind/login', Component: LoginToBindPage },
            { path: '/authorize', Component: AuthorizePage },
            { path: '*', Component: NotfoundPage }
        ]
    },
    { path: '/challenge', Component: ChallengePage }
]
