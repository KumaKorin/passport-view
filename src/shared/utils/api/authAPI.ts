import type { AuthLoginResponse, AuthLogoutResponse, AuthMeResponse } from '@schema/api/auth/route.schema'
import { requestUtil } from '@utils/request'

// 登录
export const login = async (data: { username: string; password: string }) => {
    try {
        const result = await requestUtil<AuthLoginResponse>('/auth/login', {
            method: 'POST',
            data
        })
        return result
    } catch (error) {
        console.error('登录失败:', error)
        throw error
    }
}

// 登出
export const logout = async (logoutAll?: boolean) => {
    try {
        const result = await requestUtil<AuthLogoutResponse>('/auth/logout', {
            method: 'POST',
            data: logoutAll ? { logout_all: true } : undefined
        })
        return result
    } catch (error) {
        console.error('登出失败:', error)
        throw error
    }
}

// 获取当前用户信息
export const getCurrentSession = async () => {
    try {
        const result = await requestUtil<AuthMeResponse>('/auth/me', {
            method: 'GET'
        })
        return result
    } catch (error) {
        console.error('获取当前用户信息失败:', error)
        throw error
    }
}
