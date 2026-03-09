import AuthorizeFeature from '@features/main/authorize/Authorize.feature'
import MainLayout from '@layouts/Main.layouts'

const AuthorizePage = () => {
    return (
        <MainLayout>
            <AuthorizeFeature />
        </MainLayout>
    )
}

export default AuthorizePage
