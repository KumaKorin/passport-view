import type {
    ProfileDetailResponse,
    ProfileListResponse,
    ProfileSetPrimaryResponse
} from '@schema/api/profile/response.schema'
import { type ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { requestUtil } from '@utils/request'

export const profileListRequest = async () => {
    const fetchResult = await requestUtil<ProfileListResponse>('/profile/list', {
        method: 'GET'
    })

    return fetchResult
}

export const profileChangePrimaryRequest = async (data: ProfileChangePrimaryRequest) => {
    const fetchResult = await requestUtil<ProfileSetPrimaryResponse>('/profile/set-primary', {
        method: 'PATCH',
        body: data
    })

    return fetchResult
}

export const profileDetailRequest = async (profile_id: string) => {
    const fetchResult = await requestUtil<ProfileDetailResponse>(`/profile/id/${profile_id}`, {
        method: 'GET'
    })

    return fetchResult
}
