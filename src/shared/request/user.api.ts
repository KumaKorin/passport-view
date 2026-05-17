import type { UserMeResponse, UserSettingsResponse } from '@schema/api/user/response.schema'
import type { UserSettingsRequest } from '@schema/user.schema'
import { requestUtil } from '@utils/request'

export const userGetMeRequest = async () => {
    const fetchResult = await requestUtil<UserMeResponse>('/user/me', {
        method: 'GET'
    })

    return fetchResult
}

export const userSettingPatchRequest = async (data: UserSettingsRequest) => {
    const fetchResult = await requestUtil<UserSettingsResponse>('/user/settings', {
        method: 'PATCH',
        body: data
    })

    return fetchResult
}
