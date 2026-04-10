import OverviewFeature from '@features/dash/overview/Overview.dash.feature'
import useDashOverviewAPI from '@features/dash/overview/useDashOverviewAPI'

const OverviewPage = () => {
    const { data } = useDashOverviewAPI()
    return <OverviewFeature props={data} />
}

export default OverviewPage
