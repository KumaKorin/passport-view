import type {
    ProfileAuthorizeResponse,
    ProfileDetailResponse,
    ProfileListResponse,
    ProfileSelectFetchListResponse,
    ProfileSelectResponse,
    ProfileSetPrimaryResponse
} from '@schema/api/profile/response.schema'
import {
    type ProfileAuthorizeAppRequest,
    type ProfileChangePrimaryRequest,
    type ProfileSelectFetchListRequest,
    type ProfileSelectRequest
} from '@schema/profile.schema'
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

export const profileSelectRequest = async (data: ProfileSelectRequest) => {
    const fetchResult = await requestUtil<ProfileSelectResponse>('/profile/select', {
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

export const profileSelectFetchListRequest = async (data: ProfileSelectFetchListRequest) => {
    const fetchResult = await requestUtil<ProfileSelectFetchListResponse>('/profile/select/fetch-list', {
        method: 'GET',
        query: data
    })

    return fetchResult
}

export const profileAuthorizeRequest = async (data: ProfileAuthorizeAppRequest) => {
    const fetchResult = await requestUtil<ProfileAuthorizeResponse>('/profile/authorize', {
        method: 'POST',
        body: data
    })

    return fetchResult
}
