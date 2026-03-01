import RegisterFeature from '@features/main/auth/Register.feature'
import MainLayout from '@layouts/Main.layouts'

const RegisterPage = () => {
    return (
        <MainLayout>
            <RegisterFeature />
        </MainLayout>
    )
}

export default RegisterPage
