import type { ProfileChangePrimaryRequest, ProfileType } from '@schema/profile.schema'
import { getProfileList, setPrimaryProfile as setPrimaryProfileAPI } from '@utils/api/profileAPI'
import { useCallback, useState } from 'react'

export const useProfileAPI = () => {
    const [profiles, setProfiles] = useState<ProfileType[]>([])
    const [loading, setLoading] = useState(false)

    const fetchProfileList = useCallback(async () => {
        setLoading(true)
        try {
            const res = await getProfileList()
            if (res.success && res.data) {
                setProfiles(
                    res.data.map((item) => ({
                        ...item,
                        created_at: item.created_at,
                        avatar: item.avatar,
                        status: item.status
                    })) as ProfileType[]
                )
            }
        } catch (err) {
            console.error('Fetch profile list error:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    const setPrimaryProfile = useCallback(
        async (data: ProfileChangePrimaryRequest) => {
            try {
                const res = await setPrimaryProfileAPI(data)
                if (res.success) {
                    await fetchProfileList()
                }
                return res
            } catch (err) {
                console.error('Set primary profile error:', err)
                return { success: false, message: '请求发生错误' }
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
