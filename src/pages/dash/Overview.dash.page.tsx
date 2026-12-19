import OverviewFeature from '@features/dash/overview/Overview.dash.feature'
import useDashOverviewAPI from '@features/dash/overview/useDashOverviewAPI'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const OverviewPage = () => {
    const { data, activities, retryActivities } = useDashOverviewAPI()
    useDocumentTitle('概览 - 控制台')
    return <OverviewFeature props={data} activities={{ ...activities, onRetry: retryActivities }} />
}

export default OverviewPage
