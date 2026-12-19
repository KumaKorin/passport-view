import type { SitePublicConfigsResponse } from '@schema/api/site/response.schema'
import { requestUtil } from '@utils/request'

export const siteGetPublicConfigsRequest = async () => {
    return requestUtil<SitePublicConfigsResponse>('/site/configs', {
        method: 'GET'
    })
}
