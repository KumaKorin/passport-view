import { appListRequest } from '@apis/app.api'
import { profileListRequest } from '@apis/profile.api'
import { userGetActivitiesRequest } from '@apis/user.api'
import { useSiteConfig } from '@context/SiteConfig.context'
import { useUserSession } from '@context/UserSession.context'
import type { OverviewFeatureProps } from '@features/dash/overview/Overview.dash.feature'
import { normalizeProfileStatus, normalizeRole } from '@maps/profile.text.map'
import type { UserActivityItemResponse } from '@schema/api/user/response.schema'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import { sortProfilesByPrimaryAndCreatedAt } from '@utils/sortProfiles'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

type OverviewStage = 'idle' | 'loading' | 'success' | 'error'

interface ActivitiesState {
    loading: boolean
    error: string | null
    items: UserActivityItemResponse[]
    total: number
}

interface UseDashOverviewAPIResult {
    stage: OverviewStage
    data: OverviewFeatureProps
    error: string | null
    activities: ActivitiesState
    retryActivities: () => void
}

const OVERVIEW_ACTIVITY_LIMIT = 5

const emptyActivitiesState: ActivitiesState = {
    loading: false,
    error: null,
    items: [],
    total: 0
}

const initialActivitiesState: ActivitiesState = {
    loading: true,
    error: null,
    items: [],
    total: 0
}

const emptyOverviewData: OverviewFeatureProps = {
    appCount: null,
    profile: {
        healthStatus: 'normal',
        profiles: []
    },
    account: {
        passportUID: '-',
        email: '-',
        createdAt: '-',
        twoStepVerificationEnabled: false
    },
    session: {
        isPrimary: false,
        lastLogin: '-',
        globalRole: 'member'
    }
}

const normalizeCreatedAt = (value: unknown): number => {
    if (value instanceof Date) return value.getTime()
    if (typeof value === 'string' || typeof value === 'number') {
        const timestamp = new Date(value).getTime()
        return Number.isNaN(timestamp) ? Date.now() : timestamp
    }
    return Date.now()
}

export const useDashOverviewAPI = (): UseDashOverviewAPIResult => {
    const { user, isPrimary, loading: sessionLoading } = useUserSession()
    const { config: siteConfig } = useSiteConfig()
    const announcement = siteConfig.brand.announcement.trim() || undefined
    const [stage, setStage] = useState<OverviewStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const [data, setData] = useState<OverviewFeatureProps>(emptyOverviewData)
    const [activities, setActivities] = useState<ActivitiesState>(initialActivitiesState)
    const mountedRef = useRef(true)
    const activitiesReqIdRef = useRef(0)

    useEffect(() => {
        mountedRef.current = true
        return () => {
            mountedRef.current = false
        }
    }, [])

    const fetchActivitiesOnly = useCallback(async () => {
        if (!isPrimary) {
            activitiesReqIdRef.current += 1
            setActivities(emptyActivitiesState)
            return
        }

        const reqId = ++activitiesReqIdRef.current
        setActivities((prev) => ({ ...prev, loading: true, error: null }))
        try {
            const res = await userGetActivitiesRequest({ offset: 0, limit: OVERVIEW_ACTIVITY_LIMIT })
            if (!mountedRef.current || reqId !== activitiesReqIdRef.current) return
            if (res.success && res.data) {
                setActivities({
                    loading: false,
                    error: null,
                    items: res.data.items,
                    total: res.data.total
                })
            } else {
                setActivities({
                    loading: false,
                    error: res.message || '获取登录活动失败',
                    items: [],
                    total: 0
                })
            }
        } catch {
            if (!mountedRef.current || reqId !== activitiesReqIdRef.current) return
            setActivities({
                loading: false,
                error: '网络异常，获取登录活动失败',
                items: [],
                total: 0
            })
        }
    }, [isPrimary])

    useEffect(() => {
        if (sessionLoading) return

        let mounted = true

        const fetchOverview = async () => {
            const activitiesReqId = ++activitiesReqIdRef.current
            setStage('loading')
            setError(null)
            if (isPrimary) {
                setActivities((prev) => ({ ...prev, loading: true, error: null }))
            } else {
                setActivities(emptyActivitiesState)
            }

            try {
                const [profileRes, appRes, activitiesRes] = await Promise.all([
                    profileListRequest(),
                    isPrimary ? appListRequest() : Promise.resolve(null),
                    isPrimary
                        ? userGetActivitiesRequest({ offset: 0, limit: OVERVIEW_ACTIVITY_LIMIT })
                        : Promise.resolve(null)
                ])

                const profiles = profileRes.success && Array.isArray(profileRes.data) ? profileRes.data : []
                const appCount = isPrimary ? (appRes?.success && appRes.data?.apps ? appRes.data.apps.length : 0) : null
                const mappedProfiles = sortProfilesByPrimaryAndCreatedAt(
                    profiles.map((profile) => {
                        const status = normalizeProfileStatus(profile.status)

                        const avatar_url = profile.player?.player_name
                            ? getProfileAvatar(profile.player.player_name)
                            : DEFAULT_AVATAR_URL

                        return {
                            name: profile.player?.player_name ?? '未绑定玩家',
                            uuid: profile.id,
                            status,
                            role: normalizeRole(profile.player?.role),
                            is_primary: profile.is_primary,
                            avatar_url,
                            created_at: normalizeCreatedAt(profile.created_at)
                        }
                    }),
                    (profile) => ({
                        isPrimary: profile.is_primary,
                        createdAt: profile.created_at
                    })
                )

                const hasAbnormalProfile = mappedProfiles.some((profile) => profile.status !== 'active')

                const nextData: OverviewFeatureProps = {
                    appCount,
                    profile: {
                        healthStatus: hasAbnormalProfile ? 'critical' : 'normal',
                        profiles: mappedProfiles
                    },
                    account: {
                        passportUID: user?.username ?? '-',
                        email: user?.email ?? '-',
                        createdAt: user?.created_at ?? '-',
                        twoStepVerificationEnabled: false
                    },
                    session: {
                        isPrimary,
                        lastLogin: user?.last_login_at ?? '-',
                        globalRole: normalizeRole(user?.global_role)
                    }
                }

                if (!mounted) return
                setData(nextData)

                if (isPrimary && activitiesReqId === activitiesReqIdRef.current) {
                    if (activitiesRes?.success && activitiesRes.data) {
                        setActivities({
                            loading: false,
                            error: null,
                            items: activitiesRes.data.items,
                            total: activitiesRes.data.total
                        })
                    } else {
                        setActivities({
                            loading: false,
                            error: activitiesRes?.message || '获取登录活动失败',
                            items: [],
                            total: 0
                        })
                    }
                }

                setStage('success')
            } catch (err) {
                console.error('Fetch dash overview error:', err)
                if (!mounted) return
                setError('获取概览数据失败，请稍后重试')
                if (isPrimary && activitiesReqId === activitiesReqIdRef.current) {
                    setActivities({
                        loading: false,
                        error: '获取登录活动失败',
                        items: [],
                        total: 0
                    })
                }
                setStage('error')
            }
        }

        fetchOverview()
        return () => {
            mounted = false
            activitiesReqIdRef.current += 1
        }
    }, [isPrimary, sessionLoading, user])

    const dataWithAnnouncement = useMemo<OverviewFeatureProps>(
        () => ({
            ...data,
            announcement
        }),
        [data, announcement]
    )

    return useMemo(
        () => ({ stage, data: dataWithAnnouncement, error, activities, retryActivities: fetchActivitiesOnly }),
        [stage, dataWithAnnouncement, error, activities, fetchActivitiesOnly]
    )
}

export default useDashOverviewAPI
