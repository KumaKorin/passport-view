import type {
    UserActivitiesResponse,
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

export interface UserGetActivitiesParams {
    offset?: number
    limit?: number
    from?: string
    to?: string
}

export const userGetActivitiesRequest = async (params?: UserGetActivitiesParams) => {
    const query: Record<string, string> = {}
    if (params?.offset !== undefined) query.offset = String(params.offset)
    if (params?.limit !== undefined) query.limit = String(params.limit)
    if (params?.from) query.from = params.from
    if (params?.to) query.to = params.to

    return requestUtil<UserActivitiesResponse>('/user/me/activities', {
        method: 'GET',
        query
    })
}
