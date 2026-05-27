import { appReadTicketRequest } from '@apis/app.api'
import { profileAuthorizeRequest, profileSelectFetchListRequest, profileSelectRequest } from '@apis/profile.api'
import { useQueryObject } from '@hooks/useQueryObject'
import type { AppReadTicketResponse } from '@schema/api/app/response.schema'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import { useToast } from '@ui/Toast.ui'
import { getProfileAvatar } from '@utils/getProfileAvatar'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

export type AuthorizeStep = 'loading' | 'select' | 'authorize' | 'success' | 'failed' | 'aborted'

export type AuthorizeActiveStep = 0 | 1 | 2 | 3

export interface AuthorizeProfile {
    id: string
    name: string
    avatar: string | null
    role: string
    isPrimary: boolean
    isAuthorized: boolean
}

export const useAuthorizeAPI = () => {
    const query = useQueryObject()
    const navigate = useNavigate()
    const { showError } = useToast()

    const [step, setStep] = useState<AuthorizeStep>('loading')
    const [activeStep, setActiveStep] = useState<AuthorizeActiveStep>(1)
    const [ticket, setTicket] = useState<string | null>(null)
    const [appInfo, setAppInfo] = useState<AppReadTicketResponse['app'] | null>(null)
    const [profiles, setProfiles] = useState<AuthorizeProfile[]>([])
    const [selectedProfile, setSelectedProfile] = useState<AuthorizeProfile | null>(null)
    const [redirectUrl, setRedirectUrl] = useState<string | null>(null)
    const [countdown, setCountdown] = useState(5)

    // Step 1: Validate ticket and fetch app info
    useEffect(() => {
        const ticketParam = query.ticket

        if (!ticketParam) {
            showError('缺少 ticket 参数', { position: 'top-center' })
            navigate('/')
            return
        }

        setTicket(ticketParam)

        const fetchAppInfo = async () => {
            try {
                const res = await appReadTicketRequest({ ticket: ticketParam })

                if (!res.success) {
                    // 未登录，跳转到登录页
                    if (res.status === 401) {
                        const currentUrl = `/authorize?ticket=${ticketParam}`
                        navigate(`/login?redirect_to=${encodeURIComponent(currentUrl)}`)
                        return
                    }
                    // ticket 无效或已过期
                    if (res.status === 404) {
                        showError('Ticket 已失效或不存在', { position: 'top-center' })
                        setActiveStep(0)
                        setStep('failed')
                        return
                    }
                    showError(res.message || '无效的 ticket', { position: 'top-center' })
                    setActiveStep(0)
                    setStep('failed')
                    return
                }

                if (!res.data) {
                    showError('获取应用信息失败', { position: 'top-center' })
                    setActiveStep(0)
                    setStep('failed')
                    return
                }

                setAppInfo(res.data.app)

                // Fetch available profiles
                const profileRes = await profileSelectFetchListRequest({ ticket: ticketParam })

                if (!profileRes.success || !profileRes.data) {
                    showError(profileRes.message || '获取身份列表失败', { position: 'top-center' })
                    setActiveStep(1)
                    setStep('failed')
                    return
                }

                // API 直接返回数组，不是 { profiles: [...] } 格式
                const profileList = Array.isArray(profileRes.data) ? profileRes.data : []

                const mappedProfiles: AuthorizeProfile[] = profileList.map(
                    (p: ProfileItem & { is_authorized?: boolean }) => ({
                        id: p.id,
                        name: p.player?.player_name || '未知身份',
                        avatar: p.player ? getProfileAvatar((p.player as unknown as { uuid: string }).uuid) : null,
                        role: p.player?.role || '未知角色',
                        isPrimary: p.is_primary,
                        isAuthorized: p.is_authorized ?? false
                    })
                )

                setProfiles(mappedProfiles)
                setStep('select')
            } catch (err) {
                console.error('授权流程错误:', err)
                showError('请求发生错误，请重试', { position: 'top-center' })
                setActiveStep(0)
                setStep('failed')
            }
        }

        fetchAppInfo()
    }, [])

    // Handle profile selection
    const handleProfileSelect = useCallback((profile: AuthorizeProfile) => {
        setSelectedProfile(profile)
    }, [])

    // Step 2: Handle profile confirm
    const handleConfirm = useCallback(async () => {
        if (!selectedProfile || !ticket) {
            showError('请先选择身份', { position: 'top-center' })
            return
        }

        // If profile is already authorized, proceed to select
        if (selectedProfile.isAuthorized) {
            const res = await profileSelectRequest({
                ticket,
                profile_id: selectedProfile.id
            })

            if (!res.success) {
                showError(res.message || '授权失败', { position: 'top-center' })
                setActiveStep(1)
                setStep('failed')
                return
            }

            if (res.data) {
                if ('not_authorized' in res.data && res.data.not_authorized) {
                    setActiveStep(1)
                    setStep('failed')
                    return
                }

                if ('redirect' in res.data && res.data.redirect) {
                    let redirectTo: string
                    if (!res.data.redirect.includes('passport-ticket=')) {
                        redirectTo = `${res.data.redirect}?passport-ticket=${ticket}`
                    } else {
                        redirectTo = res.data.redirect
                    }
                    setRedirectUrl(redirectTo)
                    setStep('success')
                    return
                }
            }

            setActiveStep(1)
            setStep('failed')
            return
        }

        // If profile is not authorized, switch to authorize step
        setActiveStep(2)
        setStep('authorize')
    }, [selectedProfile, ticket, showError])

    // Step 3: Handle authorize
    const handleAuthorize = useCallback(async () => {
        if (!selectedProfile || !ticket) {
            showError('授权参数错误', { position: 'top-center' })
            return
        }

        const res = await profileAuthorizeRequest({
            ticket,
            profile_id: selectedProfile.id
        })

        if (!res.success) {
            showError(res.message || '授权失败', { position: 'top-center' })
            setActiveStep(2)
            setStep('failed')
            return
        }

        // After authorize, proceed to select
        const selectRes = await profileSelectRequest({
            ticket,
            profile_id: selectedProfile.id
        })

        if (!selectRes.success) {
            showError(selectRes.message || '选择身份失败', { position: 'top-center' })
            setActiveStep(2)
            setStep('failed')
            return
        }

        if (selectRes.data) {
            if ('not_authorized' in selectRes.data && selectRes.data.not_authorized) {
                setActiveStep(2)
                setStep('failed')
                return
            }

            if ('redirect' in selectRes.data && selectRes.data.redirect) {
                setRedirectUrl(selectRes.data.redirect)
                setStep('success')
                return
            }
        }

        setActiveStep(2)
        setStep('failed')
    }, [selectedProfile, ticket, showError])

    // Handle abort
    const handleAbort = useCallback(() => {
        setStep('aborted')
    }, [])

    // Auto redirect after success
    useEffect(() => {
        if (step !== 'success' || !redirectUrl) return

        const ticketParam = redirectUrl.includes('?') ? `&passport-ticket=${ticket}` : `?passport-ticket=${ticket}`
        const fullUrl = `${redirectUrl}${ticketParam}`

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer)
                    window.location.href = fullUrl
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [step, redirectUrl, ticket])

    return {
        step,
        activeStep,
        ticket,
        appInfo,
        profiles,
        selectedProfile,
        redirectUrl,
        countdown,
        handleProfileSelect,
        handleConfirm,
        handleAuthorize,
        handleAbort
    }
}
