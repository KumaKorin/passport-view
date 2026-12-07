import { userGetAuthorizedAppsRequest, userGetMeRequest, userRevokeAuthorizedAppRequest } from '@apis/user.api'
import type { SubjectAuthorizations } from '@schema/api/user/response.schema'
import type { UserRevokeAuthorizedAppRequest } from '@schema/user.schema'
import { useToast } from '@ui/Toast.ui'
import { sortProfilesByPrimaryAndCreatedAt } from '@utils/sortProfiles'
import { useCallback, useEffect, useState } from 'react'

export type UserSubjectAuthorization = Extract<SubjectAuthorizations, { subject_type: 'user' }>
export type ProfileSubjectAuthorization = Extract<SubjectAuthorizations, { subject_type: 'profile' }>

export const buildRevokeKey = (subjectType: 'user' | 'profile', subjectId: string, appId: string) =>
    `${subjectType}:${subjectId}:${appId}`

export const useAuthorizationsAPI = () => {
    const [loading, setLoading] = useState(true)
    const [isPrimary, setIsPrimary] = useState<boolean | null>(null)
    const [userSubject, setUserSubject] = useState<UserSubjectAuthorization | null>(null)
    const [profileSubjects, setProfileSubjects] = useState<ProfileSubjectAuthorization[]>([])
    const [error, setError] = useState<string | null>(null)
    const [revokingKey, setRevokingKey] = useState<string | null>(null)
    const { showError, showToast } = useToast()

    const loadAuthorizations = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const meRes = await userGetMeRequest()
            if (!meRes.success || !meRes.data) {
                const msg = meRes.message || '获取账号信息失败，请稍后重试'
                setError(msg)
                showError(msg, { position: 'top-center' })
                return
            }

            setIsPrimary(meRes.data.is_primary)

            if (!meRes.data.is_primary) {
                setUserSubject(null)
                setProfileSubjects([])
                return
            }

            const authRes = await userGetAuthorizedAppsRequest()
            if (!authRes.success || !authRes.data) {
                const msg = authRes.message || '获取已授权应用列表失败，请稍后重试'
                setError(msg)
                showError(msg, { position: 'top-center' })
                return
            }

            let nextUserSubject: UserSubjectAuthorization | null = null
            const nextProfileSubjects: ProfileSubjectAuthorization[] = []

            for (const item of authRes.data) {
                if (item.subject_type === 'user') {
                    nextUserSubject = item
                } else {
                    nextProfileSubjects.push(item)
                }
            }

            const createdAtByProfileId = new Map(meRes.data.profiles.map((p) => [p.id, p.created_at]))
            const sortedProfileSubjects = sortProfilesByPrimaryAndCreatedAt(nextProfileSubjects, (item) => ({
                isPrimary: item.profile.is_primary,
                createdAt: createdAtByProfileId.get(item.profile.id)
            }))

            setUserSubject(nextUserSubject)
            setProfileSubjects(sortedProfileSubjects)
        } catch (err) {
            console.error('Load authorized apps error:', err)
            const msg = '获取已授权应用列表失败，请稍后重试'
            setError(msg)
            showError(msg, { position: 'top-center' })
        } finally {
            setLoading(false)
        }
    }, [showError])

    useEffect(() => {
        loadAuthorizations()
    }, [loadAuthorizations])

    const revokeApp = useCallback(
        async (payload: UserRevokeAuthorizedAppRequest): Promise<boolean> => {
            const key = buildRevokeKey(payload.subject_type, payload.subject_id, payload.app_id)
            setRevokingKey(key)

            try {
                const res = await userRevokeAuthorizedAppRequest(payload)
                if (!res.success || !res.data?.revoked) {
                    const msg = res.message || '撤销授权失败，请稍后重试'
                    showError(msg, { position: 'top-center' })
                    return false
                }

                if (payload.subject_type === 'user') {
                    setUserSubject((prev) =>
                        prev && prev.subject_id === payload.subject_id
                            ? {
                                  ...prev,
                                  authorized_apps: prev.authorized_apps.filter((app) => app.id !== payload.app_id)
                              }
                            : prev
                    )
                } else {
                    setProfileSubjects((prev) =>
                        prev.map((group) =>
                            group.subject_id === payload.subject_id
                                ? {
                                      ...group,
                                      authorized_apps: group.authorized_apps.filter((app) => app.id !== payload.app_id)
                                  }
                                : group
                        )
                    )
                }

                showToast('已撤销应用授权', { type: 'info', position: 'top-center' })
                return true
            } catch (err) {
                console.error('Revoke authorized app error:', err)
                showError('撤销授权失败，请稍后重试', { position: 'top-center' })
                return false
            } finally {
                setRevokingKey(null)
            }
        },
        [showError, showToast]
    )

    return {
        loading,
        isPrimary,
        userSubject,
        profileSubjects,
        error,
        revokingKey,
        reload: loadAuthorizations,
        revokeApp
    }
}
