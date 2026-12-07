import { adminGetUserDetailRequest, adminListProfilesRequest } from '@apis/admin.api'
import type { AdminAuditsListResponse, AdminProfilesListResponse } from '@schema/api/admin/response.schema'
import { useEffect, useState } from 'react'

type AuditItem = AdminAuditsListResponse['items'][number]
type AdminProfileListItem = AdminProfilesListResponse['items'][number]

export interface ResolvedUserInfo {
    id: string
    username: string
    displayName: string
    primaryPlayerName?: string | null
}

export interface ResolvedProfileInfo {
    id: string
    playerName: string | null
    isPrimary: boolean
    ownerId?: string
    ownerDisplayName?: string
    ownerUsername?: string
    fullProfile?: AdminProfileListItem
}

export interface AuditEntityCache {
    users: Record<string, ResolvedUserInfo>
    profiles: Record<string, ResolvedProfileInfo>
}

// Module-level cache shared across Overview, Audits, and OpenPlatform pages
const userStore = new Map<string, ResolvedUserInfo | null>()
const profileStore = new Map<string, ResolvedProfileInfo | null>()
const pendingUsers = new Map<string, Promise<void>>()
let profilesFallbackLoaded = false
let pendingProfilesFallback: Promise<void> | null = null

const fetchUserAndProfiles = (userId: string): Promise<void> => {
    if (userStore.has(userId)) return Promise.resolve()
    const existing = pendingUsers.get(userId)
    if (existing) return existing

    const task = (async () => {
        try {
            const res = await adminGetUserDetailRequest(userId)
            if (res.success && res.data?.user) {
                const u = res.data.user
                const profiles = res.data.profiles ?? []
                const primaryPlayer =
                    profiles.find((p) => p.is_primary)?.player?.player_name ?? profiles[0]?.player?.player_name ?? null

                userStore.set(userId, {
                    id: u.id,
                    username: u.username,
                    displayName: u.display_name,
                    primaryPlayerName: primaryPlayer
                })

                for (const p of profiles) {
                    profileStore.set(p.id, {
                        id: p.id,
                        playerName: p.player?.player_name ?? null,
                        isPrimary: p.is_primary,
                        ownerId: u.id,
                        ownerDisplayName: u.display_name,
                        ownerUsername: u.username,
                        fullProfile: {
                            ...p,
                            user: {
                                id: u.id,
                                username: u.username,
                                email: u.email,
                                display_name: u.display_name,
                                status: u.status,
                                global_role: u.global_role
                            }
                        }
                    })
                }
            } else {
                userStore.set(userId, null)
            }
        } catch {
            userStore.set(userId, null)
        } finally {
            pendingUsers.delete(userId)
        }
    })()

    pendingUsers.set(userId, task)
    return task
}

const fetchProfilesFallback = (): Promise<void> => {
    if (profilesFallbackLoaded) return Promise.resolve()
    if (pendingProfilesFallback) return pendingProfilesFallback

    pendingProfilesFallback = (async () => {
        try {
            const res = await adminListProfilesRequest({ offset: 0, limit: 100, include_deleted: true })
            if (res.success && res.data?.items) {
                for (const p of res.data.items) {
                    profileStore.set(p.id, {
                        id: p.id,
                        playerName: p.player?.player_name ?? null,
                        isPrimary: p.is_primary,
                        ownerId: p.user?.id,
                        ownerDisplayName: p.user?.display_name,
                        ownerUsername: p.user?.username,
                        fullProfile: p
                    })
                    if (p.user && !userStore.has(p.user.id)) {
                        userStore.set(p.user.id, {
                            id: p.user.id,
                            username: p.user.username,
                            displayName: p.user.display_name,
                            primaryPlayerName: p.is_primary ? (p.player?.player_name ?? null) : null
                        })
                    }
                }
            }
        } finally {
            profilesFallbackLoaded = true
            pendingProfilesFallback = null
        }
    })()

    return pendingProfilesFallback
}

const buildSnapshot = (items: AuditItem[]): AuditEntityCache => {
    const users: Record<string, ResolvedUserInfo> = {}
    const profiles: Record<string, ResolvedProfileInfo> = {}

    for (const item of items) {
        if (item.operator_id) {
            const u = userStore.get(item.operator_id)
            if (u) users[item.operator_id] = u
        }
        if (item.user_id) {
            const u = userStore.get(item.user_id)
            if (u) users[item.user_id] = u
        }
        if (item.profile_id) {
            const p = profileStore.get(item.profile_id)
            if (p) profiles[item.profile_id] = p
        }
    }

    return { users, profiles }
}

export const useAuditEntityResolver = (items: AuditItem[]): AuditEntityCache => {
    const [snapshot, setSnapshot] = useState<AuditEntityCache>(() => buildSnapshot(items))

    useEffect(() => {
        if (items.length === 0) return
        let cancelled = false

        const run = async () => {
            setSnapshot(buildSnapshot(items))

            const missingUserIds = new Set<string>()
            for (const item of items) {
                if (item.operator_id && !userStore.has(item.operator_id)) {
                    missingUserIds.add(item.operator_id)
                }
                if (item.user_id && !userStore.has(item.user_id)) {
                    missingUserIds.add(item.user_id)
                }
            }

            if (missingUserIds.size > 0) {
                await Promise.allSettled(Array.from(missingUserIds).map((uid) => fetchUserAndProfiles(uid)))
                if (cancelled) return
                setSnapshot(buildSnapshot(items))
            }

            const hasUnresolvedProfile = items.some((item) => item.profile_id && !profileStore.has(item.profile_id))
            if (hasUnresolvedProfile && !profilesFallbackLoaded) {
                await fetchProfilesFallback()
                if (cancelled) return
                setSnapshot(buildSnapshot(items))
            }
        }

        void run()
        return () => {
            cancelled = true
        }
    }, [items])

    return snapshot
}

/** 优先展示用户自定义 display_name；若未自定义（等于 username）且有主身份，则展示主身份玩家名 */
export const resolvePreferredDisplayName = (
    displayName?: string | null,
    username?: string | null,
    primaryPlayerName?: string | null
): string => {
    const dn = displayName?.trim()
    const un = username?.trim()
    if (dn && dn !== un) return dn
    if (primaryPlayerName?.trim()) return primaryPlayerName.trim()
    if (dn) return dn
    if (un) return un
    return '未命名用户'
}

export const formatResolvedUser = (user?: ResolvedUserInfo, fallbackId?: string | null): string => {
    if (user) {
        return resolvePreferredDisplayName(user.displayName, user.username, user.primaryPlayerName)
    }
    if (!fallbackId) return '-'
    return `${fallbackId.slice(0, 8)}…`
}

export const formatResolvedUserShort = (user?: ResolvedUserInfo, fallbackId?: string | null): string => {
    return formatResolvedUser(user, fallbackId)
}

export const formatResolvedProfile = (profile?: ResolvedProfileInfo, fallbackId?: string | null): string => {
    if (profile?.playerName) return profile.playerName
    if (!fallbackId) return '-'
    return `${fallbackId.slice(0, 8)}…`
}
