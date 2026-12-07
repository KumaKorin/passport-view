import ForgetPasswordFeature from '@features/main/auth/ForgetPassword.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const ForgetPasswordPage = () => {
    useDocumentTitle('忘记密码')

    return <ForgetPasswordFeature />
}

export default ForgetPasswordPage
