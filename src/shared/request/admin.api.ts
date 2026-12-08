import type { SiteOptionKey } from '@passport-types/siteoptions.type'
import type {
    AdminDeleteAppBody,
    AdminUpdateAppBody,
    AdminUpdateProfileStatusBody,
    AdminUpdateSiteOptionBody,
    AdminUpdateUserRoleBody,
    AdminUpdateUserStatusBody
} from '@schema/admin.schema'
import type {
    AdminAppDetailResponse,
    AdminAppsListResponse,
    AdminAuditsListResponse,
    AdminDeleteAppResponse,
    AdminOverviewResponse,
    AdminProfileDetailResponse,
    AdminProfilesListResponse,
    AdminRevokeUserSessionsResponse,
    AdminSecurityAuditsListResponse,
    AdminSiteOptionsListResponse,
    AdminUpdateAppResponse,
    AdminUpdateProfileStatusResponse,
    AdminUpdateSiteOptionResponse,
    AdminUpdateUserRoleResponse,
    AdminUpdateUserStatusResponse,
    AdminUserDetailResponse,
    AdminUsersListResponse
} from '@schema/api/admin/response.schema'
import { requestUtil } from '@utils/request'

type QueryInput = Record<string, string | number | boolean | undefined | null>

const toQuery = (params?: QueryInput): Record<string, string> | undefined => {
    if (!params) return undefined
    const result: Record<string, string> = {}
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '') continue
        result[key] = typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value)
    }
    return Object.keys(result).length > 0 ? result : undefined
}

export interface AdminUsersQueryParams {
    offset?: number
    limit?: number
    search?: string
    status?: 'active' | 'inactive' | 'suspended' | 'banned'
    global_role?: 'member' | 'moderator' | 'staff' | 'owner'
    include_deleted?: boolean
}

export interface AdminProfilesQueryParams {
    offset?: number
    limit?: number
    user_id?: string
    status?: 'active' | 'inactive' | 'suspended' | 'banned'
    search?: string
    include_deleted?: boolean
}

export interface AdminAppsQueryParams {
    offset?: number
    limit?: number
    search?: string
    status?: 'active' | 'inactive' | 'suspended' | 'deleted'
    is_internal?: boolean
    owner_id?: string
    include_deleted?: boolean
}

export interface AdminAuditsQueryParams {
    offset?: number
    limit?: number
    user_id?: string
    operator_id?: string
    profile_id?: string
    action?: string
    request_id?: string
    from?: string
    to?: string
}

export interface AdminSecurityAuditsQueryParams {
    offset?: number
    limit?: number
    action?: string
    ip_address?: string
    request_id?: string
    from?: string
    to?: string
}

// 1. 概览统计
export const adminGetOverviewRequest = async (refresh?: boolean) => {
    return requestUtil<AdminOverviewResponse>('/admin/overview', {
        method: 'GET',
        query: toQuery(refresh ? { refresh: true } : undefined)
    })
}

// 2. 用户管理
export const adminListUsersRequest = async (params?: AdminUsersQueryParams) => {
    return requestUtil<AdminUsersListResponse>('/admin/users', {
        method: 'GET',
        query: toQuery(params as QueryInput)
    })
}

export const adminGetUserDetailRequest = async (userId: string) => {
    return requestUtil<AdminUserDetailResponse>(`/admin/users/${userId}`, {
        method: 'GET'
    })
}

export const adminUpdateUserStatusRequest = async (userId: string, body: AdminUpdateUserStatusBody) => {
    return requestUtil<AdminUpdateUserStatusResponse>(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body
    })
}

export const adminUpdateUserRoleRequest = async (userId: string, body: AdminUpdateUserRoleBody) => {
    return requestUtil<AdminUpdateUserRoleResponse>(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body
    })
}

export const adminRevokeUserSessionsRequest = async (userId: string) => {
    return requestUtil<AdminRevokeUserSessionsResponse>(`/admin/users/${userId}/revoke-sessions`, {
        method: 'POST',
        body: {}
    })
}

// 3. Profile 管理
export const adminListProfilesRequest = async (params?: AdminProfilesQueryParams) => {
    return requestUtil<AdminProfilesListResponse>('/admin/profiles', {
        method: 'GET',
        query: toQuery(params as QueryInput)
    })
}

export const adminGetProfileDetailRequest = async (profileId: string) => {
    return requestUtil<AdminProfileDetailResponse>(`/admin/profiles/${profileId}`, {
        method: 'GET'
    })
}

export const adminUpdateProfileStatusRequest = async (profileId: string, body: AdminUpdateProfileStatusBody) => {
    return requestUtil<AdminUpdateProfileStatusResponse>(`/admin/profiles/${profileId}/status`, {
        method: 'PATCH',
        body
    })
}

// 4. 应用管理
export const adminListAppsRequest = async (params?: AdminAppsQueryParams) => {
    return requestUtil<AdminAppsListResponse>('/admin/apps', {
        method: 'GET',
        query: toQuery(params as QueryInput)
    })
}

export const adminGetAppDetailRequest = async (appId: string) => {
    return requestUtil<AdminAppDetailResponse>(`/admin/apps/${appId}`, {
        method: 'GET'
    })
}

export const adminUpdateAppRequest = async (appId: string, body: AdminUpdateAppBody) => {
    return requestUtil<AdminUpdateAppResponse>(`/admin/apps/${appId}`, {
        method: 'PATCH',
        body
    })
}

export const adminDeleteAppRequest = async (appId: string, body?: AdminDeleteAppBody) => {
    return requestUtil<AdminDeleteAppResponse>(`/admin/apps/${appId}/delete`, {
        method: 'POST',
        body: body ?? {}
    })
}

// 5. 审计日志
export const adminListAuditsRequest = async (params?: AdminAuditsQueryParams) => {
    return requestUtil<AdminAuditsListResponse>('/admin/audits', {
        method: 'GET',
        query: toQuery(params as QueryInput)
    })
}

export const adminListSecurityAuditsRequest = async (params?: AdminSecurityAuditsQueryParams) => {
    return requestUtil<AdminSecurityAuditsListResponse>('/admin/security-audits', {
        method: 'GET',
        query: toQuery(params as QueryInput)
    })
}

// 6. 站点配置
export const adminListSiteOptionsRequest = async () => {
    return requestUtil<AdminSiteOptionsListResponse>('/admin/site-options', {
        method: 'GET'
    })
}

export const adminUpdateSiteOptionRequest = async (key: SiteOptionKey, body: AdminUpdateSiteOptionBody) => {
    return requestUtil<AdminUpdateSiteOptionResponse>(`/admin/site-options/${encodeURIComponent(key)}`, {
        method: 'PUT',
        body
    })
}

// 7. 后端版本信息
export interface SystemVersionInfo {
    api: string
    version: string
    build: string
}

export const EXPECTED_API_VERSION = '1.1.261208'

export type ApiVersionMatchStatus = 'matched' | 'mismatch' | 'unknown'

export const getApiVersionMatchStatus = (api?: string | null): ApiVersionMatchStatus => {
    if (!api) return 'unknown'
    return api === EXPECTED_API_VERSION ? 'matched' : 'mismatch'
}

export const systemGetVersionRequest = async () => {
    return requestUtil<SystemVersionInfo>('/version', {
        method: 'GET'
    })
}
