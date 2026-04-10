import type { GetProfileInfoResponseData, ListProfileResponseData } from '@schema/api/profile/route.schema'
import type { ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { type RequestResult, requestUtil } from '@utils/request'

const normalizeProfileListData = (value: unknown): ListProfileResponseData => {
    if (Array.isArray(value)) {
        return value as ListProfileResponseData
    }

    if (value && typeof value === 'object' && 'profiles' in value) {
        const profiles = (value as { profiles?: unknown }).profiles
        if (Array.isArray(profiles)) {
            return profiles as ListProfileResponseData
        }
    }

    return []
}

export const setPrimaryProfile = async (data: ProfileChangePrimaryRequest) => {
    try {
        const result = await requestUtil<null>('/profile/set-primary', {
            method: 'PATCH',
            data
        })
        return result
    } catch (error) {
        console.error('设置主账号失败:', error)
        throw error
    }
}

export const getProfileList = async () => {
    try {
        const result = await requestUtil<ListProfileResponseData>('/profile/list', {
            method: 'GET'
        })

        const normalizedResult: RequestResult<ListProfileResponseData> = {
            ...result,
            data: normalizeProfileListData(result.data)
        }

        return normalizedResult
    } catch (error) {
        console.error('获取个人资料列表失败:', error)
        throw error
    }
}

export const getProfileInfo = async (profileUUID: string) => {
    try {
        const result = await requestUtil<GetProfileInfoResponseData>(`/profile/id/${profileUUID}`, {
            method: 'GET'
        })
        return result
    } catch (error) {
        console.error('获取个人信息失败:', error)
        throw error
    }
}
