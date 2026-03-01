import LoginFormFeature from '@features/main/auth/LoginForm.feature'
import MainLayout from '@layouts/Main.layouts'

const LoginPage = () => {
    return (
        <MainLayout>
            <LoginFormFeature />
        </MainLayout>
    )
}

export default LoginPage
