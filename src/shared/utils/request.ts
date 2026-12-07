import { getConfig } from '@utils/getConfig'
import axios from 'axios'

export interface ApiResponse<T> {
    status: boolean
    code: number
    message: string
    data: T
}

export interface RequestResult<T> {
    success: boolean
    status: number
    data?: T
    message?: string
}

export type RequestOptions = {
    headers?: Record<string, string>
} & (
    | { method?: 'GET' | 'HEAD' | 'OPTIONS'; query?: Record<string, string>; body?: never }
    | { method: 'POST' | 'PUT' | 'PATCH' | 'DELETE'; query?: never; body?: Record<string, unknown> }
)

const endpoint = getConfig('API_ENDPOINT', 'https://passport.miaomc.cn/api/v1')

export const requestUtil = async <T>(path: string, options?: RequestOptions): Promise<RequestResult<T>> => {
    try {
        if (!path.startsWith('/')) {
            path = `/${path}`
        }

        const res = await axios<ApiResponse<T>>({
            baseURL: endpoint,
            url: path,
            method: options?.method || 'GET',
            headers: options?.headers,
            params: 'query' in (options ?? {}) ? options?.query : undefined,
            data: 'body' in (options ?? {}) ? options?.body : undefined,
            withCredentials: true,
            timeout: 12000
        })

        if (res.status < 200 || res.status >= 300) {
            return {
                success: false,
                status: res.status,
                message: 'HTTP 请求失败'
            }
        }

        if (!res.data.status) {
            return {
                success: false,
                status: res.status,
                data: res.data.data,
                message: res.data.message
            }
        }

        return {
            success: true,
            status: res.status,
            data: res.data.data,
            message: res.data.message
        }
    } catch (err) {
        console.error('请求发生错误:', err)

        if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
            const responseStatus = err.response?.status
            const responseMessage = err.response?.data?.message
            const responseData = err.response?.data?.data as T | undefined

            // HTTP 999: Challenge required — redirect to /challenge
            if (responseStatus === 999 && !window.location.pathname.startsWith('/challenge')) {
                window.location.href = '/challenge'
            }

            return {
                success: false,
                status: responseStatus ?? 500,
                data: responseData,
                message: responseMessage || err.message || '请求失败，请稍后重试'
            }
        }

        return {
            success: false,
            status: 500,
            message: '请求失败，请稍后重试'
        }
    }
}
