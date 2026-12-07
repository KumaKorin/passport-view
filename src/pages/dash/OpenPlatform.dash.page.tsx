import OpenPlatformFeature from '@features/dash/openplatform/OpenPlatform.dash.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import PrimaryRequiredGuard from '@routes/guards/PrimaryRequiredGuard'

const OpenPlatformPage = () => {
    useDocumentTitle('开放平台 - 控制台')
    return (
        <PrimaryRequiredGuard>
            <OpenPlatformFeature />
        </PrimaryRequiredGuard>
    )
}

export default OpenPlatformPage
