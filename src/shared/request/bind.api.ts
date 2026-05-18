import type { BindPlayerResponse } from '@schema/api/bind/response.schema'
import type { BindPlayerRequest } from '@schema/bind.schema'
import { requestUtil } from '@utils/request'

export const bindPlayerRequest = async (data: BindPlayerRequest) => {
    const fetchResult = await requestUtil<BindPlayerResponse>('/bind/player', {
        method: 'POST',
        body: data
    })
    return fetchResult
}

export const bindProcessRegisterToBind = async (
    data: { identifier: string; password: string; OTP?: string | null },
    playerInfo: { uuid: string; name: string }
) => {
    const fetchResult = await requestUtil<BindPlayerResponse>('/bind/process-bind', {
        method: 'POST',
        body: {
            type: 'new',
            player: { uuid: playerInfo.uuid, name: playerInfo.name },
            args: {
                email: data.identifier,
                password: data.password,
                OTP: data.OTP || undefined
            }
        } satisfies BindPlayerRequest
    })
    return fetchResult
}

export const bindProcessLoginToBind = async (
    data: { identifier: string; password: string },
    playerInfo: { uuid: string; name: string }
) => {
    const fetchResult = await requestUtil<BindPlayerResponse>('/bind/process-bind', {
        method: 'POST',
        body: {
            type: 'existing',
            player: { uuid: playerInfo.uuid, name: playerInfo.name },
            args: { identifier: data.identifier, password: data.password }
        } satisfies BindPlayerRequest
    })
    return fetchResult
}
