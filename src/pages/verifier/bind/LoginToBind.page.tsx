import LoginToBindFeature from '@features/main/verifier/bind/login/LoginToBind.feature'
import MainLayout from '@layouts/Main.layouts'

const LoginToBindPage = () => {
    return (
        <MainLayout>
            <LoginToBindFeature />
        </MainLayout>
    )
}

export default LoginToBindPage
