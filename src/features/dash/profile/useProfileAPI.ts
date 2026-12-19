import { profileChangePrimaryRequest, profileListRequest } from '@apis/profile.api'
import { useUserSession } from '@context/UserSession.context'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import type { ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { useCallback, useState } from 'react'

export const useProfileAPI = () => {
    const [profiles, setProfiles] = useState<ProfileItem[]>([])
    const [loading, setLoading] = useState(true)
    const [initialized, setInitialized] = useState(false)
    const { isPrimary, refresh: refreshSession } = useUserSession()

    const fetchProfileList = useCallback(async () => {
        setLoading(true)
        try {
            const res = await profileListRequest()
            if (res.success && res.data) {
                setProfiles(res.data)
            }
        } catch (err) {
            console.error('Fetch profile list error:', err)
        } finally {
            setLoading(false)
            setInitialized(true)
        }
    }, [])

    const setPrimaryProfile = useCallback(
        async (data: ProfileChangePrimaryRequest) => {
            setLoading(true)
            try {
                const res = await profileChangePrimaryRequest(data)
                if (res.success) {
                    await refreshSession()
                }
                return res
            } catch (err) {
                console.error('Set primary profile error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [refreshSession]
    )

    return {
        profiles,
        loading,
        initialized,
        isPrimary,
        fetchProfileList,
        setPrimaryProfile
    }
}
