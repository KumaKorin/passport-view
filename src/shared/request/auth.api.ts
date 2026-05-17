import {
    type AuthCheckResponse,
    type AuthFindPasswordResponse,
    type AuthLoginResponse,
    type AuthLogoutResponse,
    type AuthRegisterResponse
} from '@schema/api/auth/response.schema'
import type { AuthFindPasswordRequest, AuthLoginRequest, AuthRegistrationRequest } from '@schema/auth.schema'
import { requestUtil } from '@utils/request'

export const authLoginRequest = async (data: AuthLoginRequest) => {
    const fetchResult = await requestUtil<AuthLoginResponse>('/auth/login', {
        method: 'POST',
        body: data
    })

    return fetchResult
}

export const authRegisterRequest = async (data: AuthRegistrationRequest) => {
    const fetchResult = await requestUtil<AuthRegisterResponse>('/auth/register', {
        method: 'POST',
        body: data
    })

    return fetchResult
}

export const authLogoutRequest = async (data?: AuthLogoutResponse) => {
    let fetchResult

    if (data?.all) {
        fetchResult = await requestUtil<AuthLogoutResponse>('/auth/logout', {
            method: 'POST',
            body: data
        })
    } else {
        fetchResult = await requestUtil<AuthLogoutResponse>('/auth/logout/current', {
            method: 'GET'
        })
    }
    return fetchResult
}

export const authCheckRequest = async () => {
    const fetchResult = await requestUtil<AuthCheckResponse>('/auth/check', {
        method: 'GET'
    })

    return fetchResult
}

export const authFindPasswordRequest = async (data: AuthFindPasswordRequest) => {
    const fetchResult = await requestUtil<AuthFindPasswordResponse>('/auth/find_password', {
        method: 'POST',
        body: data
    })

    return fetchResult
}
