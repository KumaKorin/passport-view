import type { ProfileDetailResponse, ProfileListResponse } from '@schema/api/profile/response.schema'
import { type ProfileChangePrimaryRequest, type ProfileSelectRequest } from '@schema/profile.schema'
import { requestUtil } from '@utils/request'

export const profileListRequest = async () => {
    const fetchResult = await requestUtil<ProfileListResponse>('/profile/list', {
        method: 'GET'
    })

    return fetchResult
}

export const profileChangePrimaryRequest = async (data: ProfileChangePrimaryRequest) => {
    const fetchResult = await requestUtil('/profile/change_primary', {
        method: 'POST',
        body: data
    })

    return fetchResult
}

export const profileSelectRequest = async (data: ProfileSelectRequest) => {
    const fetchResult = await requestUtil('/profile/select', {
        method: 'POST',
        body: data
    })

    return fetchResult
}

export const profileDetailRequest = async (profile_id: string) => {
    const fetchResult = await requestUtil<ProfileDetailResponse>(`/profile/get/${profile_id}`, {
        method: 'GET'
    })

    return fetchResult
}
