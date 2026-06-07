import OpenPlatformFeature from '@features/dash/openplatform/OpenPlatform.dash.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const OpenPlatformPage = () => {
    useDocumentTitle('开放能力 - 控制台')
    return <OpenPlatformFeature />
}

export default OpenPlatformPage
