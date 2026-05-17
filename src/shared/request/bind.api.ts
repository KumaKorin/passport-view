import type { BindProcessBindResponse } from '@schema/api/bind/response.schema'
import type { BindPlayerRequest } from '@schema/bind.schema'
import { requestUtil } from '@utils/request'

export const bindPlayerRequest = async (data: BindPlayerRequest) => {
    const fetchResult = await requestUtil<BindProcessBindResponse>('/bind/player', {
        method: 'POST',
        body: data
    })
    return fetchResult
}
