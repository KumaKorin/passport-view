import { profileChangePrimaryRequest, profileListRequest } from '@apis/profile.api'
import { userGetMeRequest } from '@apis/user.api'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import type { ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { useCallback, useEffect, useState } from 'react'

export const useProfileAPI = () => {
    const [profiles, setProfiles] = useState<ProfileItem[]>([])
    const [loading, setLoading] = useState(false)
    const [isPrimary, setIsPrimary] = useState<boolean | null>(null)

    useEffect(() => {
        let mounted = true
        const fetchUser = async () => {
            try {
                const res = await userGetMeRequest()
                if (!mounted) return
                if (res.success && res.data) {
                    setIsPrimary(res.data.is_primary)
                }
            } catch (err) {
                console.error('Fetch user primary status error:', err)
            }
        }
        fetchUser()
        return () => {
            mounted = false
        }
    }, [])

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
        }
    }, [])

    const setPrimaryProfile = useCallback(
        async (data: ProfileChangePrimaryRequest) => {
            setLoading(true)
            try {
                const res = await profileChangePrimaryRequest(data)
                if (res.success) {
                    // 广播事件，让 Header 知道主要身份变化了
                    window.dispatchEvent(new Event('primary-profile-changed'))
                    // 刷新页面以确保所有组件状态同步
                    window.location.reload()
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
        isPrimary,
        fetchProfileList,
        setPrimaryProfile
    }
}
