import type { OverviewFeatureProps } from '@features/dash/overview/Overview.dash.feature'
import { getCurrentSession } from '@utils/api/authAPI'
import { getProfileList } from '@utils/api/profileAPI'
import { useEffect, useMemo, useState } from 'react'

type OverviewStage = 'idle' | 'loading' | 'success' | 'error'

interface UseDashOverviewAPIResult {
    stage: OverviewStage
    data: OverviewFeatureProps
    error: string | null
}

const emptyOverviewData: OverviewFeatureProps = {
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

const normalizeRole = (role: string | undefined): 'member' | 'moderator' | 'admin' | 'super_admin' => {
    if (!role) return 'member'
    const lower = role.toLowerCase()
    if (lower === 'member' || lower === 'moderator' || lower === 'admin' || lower === 'super_admin') {
        return lower
    }
    return 'member'
}

const useDashOverviewAPI = (): UseDashOverviewAPIResult => {
    const [stage, setStage] = useState<OverviewStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const [data, setData] = useState<OverviewFeatureProps>(emptyOverviewData)

    useEffect(() => {
        let mounted = true

        const fetchOverview = async () => {
            setStage('loading')
            setError(null)

            try {
                const [profileRes, meRes] = await Promise.all([getProfileList(), getCurrentSession()])

                const profiles = profileRes.success && Array.isArray(profileRes.data) ? profileRes.data : []
                const mappedProfiles = profiles.map((profile) => {
                    const status: 'normal' | 'suspended' | 'banned' =
                        'status' in profile &&
                        (profile.status === 'normal' || profile.status === 'suspended' || profile.status === 'banned')
                            ? profile.status
                            : 'normal'

                    return {
                        name: profile.player_name,
                        uuid: profile.uuid,
                        status,
                        role: normalizeRole(profile.role),
                        is_primary: profile.is_primary,
                        avatar_url: profile.avatar ?? '',
                        created_at: normalizeCreatedAt(profile.created_at)
                    }
                })

                const hasAbnormalProfile = mappedProfiles.some((profile) => profile.status !== 'normal')

                const authData = meRes.success && meRes.data ? meRes.data : null

                const nextData: OverviewFeatureProps = {
                    profile: {
                        healthStatus: hasAbnormalProfile ? 'critical' : 'normal',
                        profiles: mappedProfiles
                    },
                    account: {
                        passportUID: authData?.username ?? '-',
                        email: authData?.email ?? '-',
                        createdAt: authData?.created_at ?? '-',
                        twoStepVerificationEnabled: false
                    },
                    session: {
                        isPrimary: authData?.primary_profile?.is_primary ?? false,
                        lastLogin: authData?.last_login_at ?? '-',
                        globalRole: normalizeRole(authData?.global_role)
                    }
                }

                if (!mounted) return
                setData(nextData)
                setStage('success')
            } catch (err) {
                console.error('Fetch dash overview error:', err)
                if (!mounted) return
                setError('获取概览数据失败，请稍后重试')
                setStage('error')
            }
        }

        fetchOverview()
        return () => {
            mounted = false
        }
    }, [])

    return useMemo(() => ({ stage, data, error }), [stage, data, error])
}

export default useDashOverviewAPI
