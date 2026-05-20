import type { AppReadTicketResponse } from '@schema/api/app/response.schema'
import type { AppCreateRequest, AppReadTicketQuery } from '@schema/app.schema'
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

export const appReadTicketRequest = async (query: AppReadTicketQuery) => {
    const fetchResult = await requestUtil<AppReadTicketResponse>('/app/read-ticket', {
        method: 'GET',
        query
    })
    return fetchResult
}
