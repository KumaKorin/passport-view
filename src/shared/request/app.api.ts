import type { AppCreateRequest } from '@schema/app.schema'
import { requestUtil } from '@utils/request'

export const appCreateRequest = async (data: AppCreateRequest) => {
    const fetchResult = await requestUtil('/app/create', {
        method: 'POST',
        body: data
    })
    return fetchResult
}

export const appListRequest = async () => {
    const fetchResult = await requestUtil('/app/list', {
        method: 'GET'
    })
    return fetchResult
}
