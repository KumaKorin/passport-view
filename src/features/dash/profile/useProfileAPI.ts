import type { ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { getProfileList, type ProfileItem, setPrimaryProfile as setPrimaryProfileAPI } from '@utils/api/profileAPI'
import { useCallback, useState } from 'react'

export const useProfileAPI = () => {
    const [profiles, setProfiles] = useState<ProfileItem[]>([])
    const [loading, setLoading] = useState(false)

    const fetchProfileList = useCallback(async () => {
        setLoading(true)
        try {
            const res = await getProfileList()
            if (res.success && res.data) {
                setProfiles(res.data)
            }
        } catch (err) {
            console.error('Fetch profile list error:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    const setPrimaryProfile = useCallback(
        async (data: ProfileChangePrimaryRequest) => {
            setLoading(true)
            try {
                const res = await setPrimaryProfileAPI(data)
                if (res.success) {
                    await fetchProfileList()
                    // 广播事件，让 Header 知道主要身份变化了，去重新拉一遍 Session
                    window.dispatchEvent(new Event('primary-profile-changed'))
                }
                return res
            } catch (err) {
                console.error('Set primary profile error:', err)
                return { success: false, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchProfileList]
    )

    return {
        profiles,
        loading,
        fetchProfileList,
        setPrimaryProfile
    }
}
