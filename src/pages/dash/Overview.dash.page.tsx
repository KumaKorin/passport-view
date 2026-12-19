import OverviewFeature from '@features/dash/overview/Overview.dash.feature'
import useDashOverviewAPI from '@features/dash/overview/useDashOverviewAPI'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const OverviewPage = () => {
    const { stage, data, activities, retryActivities } = useDashOverviewAPI()
    useDocumentTitle('概览 - 控制台')
    const loading = stage === 'idle' || stage === 'loading'
    return (
        <OverviewFeature
            props={data}
            loading={loading}
            activities={{ ...activities, loading: loading || activities.loading, onRetry: retryActivities }}
        />
    )
}

export default OverviewPage
