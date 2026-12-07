import type {
    UserAuthorizedAppsResponse,
    UserMeResponse,
    UserRevokeAuthorizedAppResponse,
    UserSettingsResponse
} from '@schema/api/user/response.schema'
import type { UserRevokeAuthorizedAppRequest, UserSettingsRequest } from '@schema/user.schema'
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

export const userGetAuthorizedAppsRequest = async () => {
    return requestUtil<UserAuthorizedAppsResponse>('/user/me/authorization', {
        method: 'GET'
    })
}

export const userRevokeAuthorizedAppRequest = async (data: UserRevokeAuthorizedAppRequest) => {
    return requestUtil<UserRevokeAuthorizedAppResponse>('/user/me/authorization/revoke', {
        method: 'POST',
        body: data
    })
}
