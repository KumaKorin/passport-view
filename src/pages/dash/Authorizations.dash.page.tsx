import AuthorizationsFeature from '@features/dash/authorizations/Authorizations.dash.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const AuthorizationsPage = () => {
    useDocumentTitle('已授权应用 - 控制台')
    return <AuthorizationsFeature />
}

export default AuthorizationsPage
