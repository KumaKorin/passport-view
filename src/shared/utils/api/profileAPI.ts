import {
    type ProfileDetailResponse,
    profileDetailResponseSchema,
    type ProfileListResponse,
    profileListResponseSchema
} from '@schema/api/profile/route.schema'
import { profileChangePrimary, type ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { type RequestResult, requestUtil } from '@utils/request'

export type ProfileItem = ProfileListResponse['profiles'][number]

export const setPrimaryProfile = async (data: ProfileChangePrimaryRequest): Promise<RequestResult<null>> => {
    try {
        const validatedInput = profileChangePrimary.parse(data)
        const result = await requestUtil<unknown>('/profile/set-primary', {
            method: 'PATCH',
            data: validatedInput
        })

        if (!result.success) {
            return result as RequestResult<null>
        }

        return { ...result, data: null }
    } catch (error) {
        console.error('设置主账号失败:', error)
        throw error
    }
}

export const getProfileList = async (): Promise<RequestResult<ProfileItem[]>> => {
    try {
        const result = await requestUtil<unknown>('/profile/list', {
            method: 'GET'
        })

        if (!result.success) {
            return result as RequestResult<ProfileItem[]>
        }

        const parsed = profileListResponseSchema.safeParse(result.data)
        if (!parsed.success) {
            return { success: false, status: result.status, message: '个人资料列表响应格式错误' }
        }

        return { ...result, data: parsed.data.profiles }
    } catch (error) {
        console.error('获取个人资料列表失败:', error)
        throw error
    }
}

export const getProfileInfo = async (profileUUID: string): Promise<RequestResult<ProfileDetailResponse>> => {
    try {
        if (!profileUUID) {
            return { success: false, status: 400, message: 'profileUUID 不能为空' }
        }

        const result = await requestUtil<unknown>(`/profile/id/${profileUUID}`, {
            method: 'GET'
        })

        if (!result.success) {
            return result as RequestResult<ProfileDetailResponse>
        }

        const parsed = profileDetailResponseSchema.safeParse(result.data)
        if (!parsed.success) {
            return { success: false, status: result.status, message: '个人信息响应格式错误' }
        }

        return { ...result, data: parsed.data }
    } catch (error) {
        console.error('获取个人信息失败:', error)
        throw error
    }
}
