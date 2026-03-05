import LoginFormFeature from '@features/main/auth/Login.feature'
import MainLayout from '@layouts/Main.layouts'

const LoginPage = () => {
    return (
        <MainLayout>
            <LoginFormFeature />
        </MainLayout>
    )
}

export default LoginPage
