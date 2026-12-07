import { authElevateSessionRequest } from '@apis/auth.api'
import { oauthAuthorizeRequest, oauthConsentRequest, oauthGetSubjectsRequest } from '@apis/oauth.api'
import { profileListRequest } from '@apis/profile.api'
import { userGetMeRequest } from '@apis/user.api'
import { useQueryObject } from '@hooks/useQueryObject'
import { normalizeProfileRole, profileTextMap } from '@maps/profile.text.map'
import type { OAuthSubjectsSuccessResponse } from '@schema/api/oauth/response.schema'
import { useToast } from '@ui/Toast.ui'
import { getProfileAvatar } from '@utils/getProfileAvatar'
import { sortProfilesByPrimaryAndCreatedAt } from '@utils/sortProfiles'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

export type AuthorizeStep = 'loading' | 'elevate' | 'select' | 'authorize' | 'success' | 'failed' | 'aborted'

export type AuthorizeActiveStep = 0 | 1 | 2 | 3

export type AuthorizeAppInfo = OAuthSubjectsSuccessResponse['app_info']

export interface AuthorizeSubject {
    type: 'user' | 'profile'
    id: string
    name: string
    avatar: string | null
    role: string
    isPrimary?: boolean
    alreadyConsented: boolean
}

const finalizeRedirectUrl = (rawUrl: string, currentTicket: string): string => {
    try {
        const parsed = new URL(rawUrl)
        if (!parsed.searchParams.has('passport-ticket')) {
            parsed.searchParams.set('passport-ticket', currentTicket)
        }
        return parsed.toString()
    } catch {
        if (rawUrl.includes('passport-ticket=')) {
            return rawUrl
        }
        const separator = rawUrl.includes('?') ? '&' : '?'
        return `${rawUrl}${separator}passport-ticket=${encodeURIComponent(currentTicket)}`
    }
}

export const useAuthorizeAPI = () => {
    const query = useQueryObject()
    const navigate = useNavigate()
    const { showError, showToast } = useToast()

    const [step, setStep] = useState<AuthorizeStep>('loading')
    const [activeStep, setActiveStep] = useState<AuthorizeActiveStep>(1)
    const [ticket, setTicket] = useState<string | null>(null)
    const [subjectType, setSubjectType] = useState<'user' | 'profile'>('profile')
    const [appInfo, setAppInfo] = useState<AuthorizeAppInfo | null>(null)
    const [subjects, setSubjects] = useState<AuthorizeSubject[]>([])
    const [selectedSubject, setSelectedSubject] = useState<AuthorizeSubject | null>(null)
    const [redirectUrl, setRedirectUrl] = useState<string | null>(null)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [countdown, setCountdown] = useState(5)
    const authorizingRef = useRef(false)

    const executeAuthorize = useCallback(
        async (ticketValue: string, subject: AuthorizeSubject, skipConsent: boolean) => {
            if (!ticketValue || authorizingRef.current) return

            authorizingRef.current = true
            setSubmitting(true)
            try {
                if (!skipConsent) {
                    const consentRes = await oauthConsentRequest({
                        ticket: ticketValue,
                        subject_id: subject.id
                    })

                    if (!consentRes.success || !consentRes.data?.consent) {
                        const msg = consentRes.message || '授权确认失败，请稍后重试'
                        showError(msg, { position: 'top-center' })
                        setErrorMessage(msg)
                        setActiveStep(2)
                        setStep('failed')
                        return
                    }
                }

                const authRes = await oauthAuthorizeRequest({
                    ticket: ticketValue,
                    subject_id: subject.id
                })

                if (!authRes.success || !authRes.data?.authorized || !authRes.data.redirect_to) {
                    if (authRes.status === 403 && subject.type === 'user') {
                        setActiveStep(1)
                        setStep('elevate')
                        showError(authRes.message || '请先提升会话权限后再授权', { position: 'top-center' })
                        return
                    }

                    const msg = authRes.message || '完成授权失败，请重试'
                    showError(msg, { position: 'top-center' })
                    setErrorMessage(msg)
                    setActiveStep(skipConsent ? 1 : 2)
                    setStep('failed')
                    return
                }

                const finalUrl = finalizeRedirectUrl(authRes.data.redirect_to, ticketValue)
                setRedirectUrl(finalUrl)
                setCountdown(5)
                setActiveStep(3)
                setStep('success')
            } catch (err) {
                console.error('执行授权错误:', err)
                const msg = '授权请求发生错误，请稍后重试'
                showError(msg, { position: 'top-center' })
                setErrorMessage(msg)
                setActiveStep(2)
                setStep('failed')
            } finally {
                authorizingRef.current = false
                setSubmitting(false)
            }
        },
        [showError]
    )

    const fetchSubjects = useCallback(
        async (ticketParam: string) => {
            setStep('loading')
            setErrorMessage(null)

            try {
                const res = await oauthGetSubjectsRequest({ ticket: ticketParam })

                if (res.status === 401) {
                    const currentUrl = `/authorize?ticket=${ticketParam}`
                    navigate(`/login?redirect_to=${encodeURIComponent(currentUrl)}`)
                    return
                }

                if (res.data && 'need_elevation' in res.data && res.data.need_elevation) {
                    setSubjectType('user')
                    setActiveStep(1)
                    setStep('elevate')
                    return
                }

                if (!res.success || !res.data) {
                    const msg =
                        res.status === 404 ? 'Ticket 已失效或不存在' : res.message || '获取授权信息失败，请检查链接'
                    showError(msg, { position: 'top-center' })
                    setErrorMessage(msg)
                    setActiveStep(0)
                    setStep('failed')
                    return
                }

                if (!('subject_type' in res.data)) {
                    const msg = '授权响应格式异常'
                    showError(msg, { position: 'top-center' })
                    setErrorMessage(msg)
                    setActiveStep(0)
                    setStep('failed')
                    return
                }

                const payload = res.data
                setAppInfo(payload.app_info)
                setSubjectType(payload.subject_type)

                if (payload.subject_type === 'user') {
                    const meRes = await userGetMeRequest().catch(() => null)
                    const displayName = meRes?.success && meRes.data?.user.display_name
                        ? meRes.data.user.display_name
                        : payload.subject.subject_name

                    const userSubject: AuthorizeSubject = {
                        type: 'user',
                        id: payload.subject.subject_id,
                        name: displayName,
                        avatar: null,
                        role: 'Passport 主账号',
                        alreadyConsented: payload.subject.already_consented
                    }

                    setSubjects([userSubject])
                    setSelectedSubject(userSubject)

                    if (userSubject.alreadyConsented) {
                        await executeAuthorize(ticketParam, userSubject, true)
                    } else {
                        setActiveStep(2)
                        setStep('authorize')
                    }
                    return
                }

                const createdAtByProfileId = new Map<string, Date | string>()
                if (payload.subjects.length > 1) {
                    const profileListRes = await profileListRequest().catch(() => null)
                    if (profileListRes?.success && Array.isArray(profileListRes.data)) {
                        for (const p of profileListRes.data) {
                            createdAtByProfileId.set(p.id, p.created_at)
                        }
                    }
                }

                const mappedProfiles: AuthorizeSubject[] = sortProfilesByPrimaryAndCreatedAt(
                    payload.subjects.map((item) => {
                        const normalizedRole = normalizeProfileRole(item.profile.player_role)
                        return {
                            type: 'profile' as const,
                            id: item.subject_id,
                            name: item.subject_name || '未知身份',
                            avatar: item.subject_name ? getProfileAvatar(item.subject_name) : null,
                            role: profileTextMap.role[normalizedRole] || item.profile.player_role || '未知角色',
                            isPrimary: item.profile.is_primary,
                            alreadyConsented: item.already_consented
                        }
                    }),
                    (subject) => ({
                        isPrimary: Boolean(subject.isPrimary),
                        createdAt: createdAtByProfileId.get(subject.id)
                    })
                )

                setSubjects(mappedProfiles)

                if (mappedProfiles.length === 1) {
                    const onlyProfile = mappedProfiles[0]
                    setSelectedSubject(onlyProfile)

                    if (onlyProfile.alreadyConsented) {
                        await executeAuthorize(ticketParam, onlyProfile, true)
                    } else {
                        setActiveStep(2)
                        setStep('authorize')
                    }
                    return
                }

                setSelectedSubject(null)
                setActiveStep(1)
                setStep('select')
            } catch (err) {
                console.error('授权流程错误:', err)
                const msg = '请求发生错误，请重试'
                showError(msg, { position: 'top-center' })
                setErrorMessage(msg)
                setActiveStep(0)
                setStep('failed')
            }
        },
        [executeAuthorize, navigate, showError]
    )

    useEffect(() => {
        const ticketParam = query.ticket

        if (!ticketParam) {
            showError('缺少 ticket 参数', { position: 'top-center' })
            navigate('/')
            return
        }

        setTicket(ticketParam)
        fetchSubjects(ticketParam)
    }, [])

    const handleSubjectSelect = useCallback((subject: AuthorizeSubject) => {
        setSelectedSubject(subject)
    }, [])

    const handleElevate = useCallback(
        async (password: string): Promise<boolean> => {
            if (!ticket) return false
            if (!password) {
                showError('请输入主账号密码', { position: 'top-center' })
                return false
            }

            setSubmitting(true)
            try {
                const res = await authElevateSessionRequest({ password })
                if (!res.success) {
                    showError(res.message || '密码验证失败，请重试', { position: 'top-center' })
                    return false
                }

                showToast('会话权限已提升', { type: 'info', position: 'top-center' })
            } catch (err) {
                console.error('会话提权失败:', err)
                showError('验证失败，请稍后重试', { position: 'top-center' })
                return false
            } finally {
                setSubmitting(false)
            }

            await fetchSubjects(ticket)
            return true
        },
        [fetchSubjects, showError, showToast, ticket]
    )

    const handleConfirm = useCallback(async () => {
        if (!selectedSubject || !ticket) {
            showError('请先选择授权主体', { position: 'top-center' })
            return
        }

        if (selectedSubject.alreadyConsented) {
            await executeAuthorize(ticket, selectedSubject, true)
            return
        }

        setActiveStep(2)
        setStep('authorize')
    }, [executeAuthorize, selectedSubject, showError, ticket])

    const handleAuthorize = useCallback(async () => {
        if (!selectedSubject || !ticket) {
            showError('授权参数错误', { position: 'top-center' })
            return
        }

        await executeAuthorize(ticket, selectedSubject, false)
    }, [executeAuthorize, selectedSubject, showError, ticket])

    const handleBackToSelect = useCallback(() => {
        if (submitting) return
        setActiveStep(1)
        setStep('select')
    }, [submitting])

    const handleAbort = useCallback(() => {
        if (submitting) return
        setStep('aborted')
    }, [submitting])

    useEffect(() => {
        if (step !== 'success' || !redirectUrl) return

        const timer = window.setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    window.clearInterval(timer)
                    window.location.href = redirectUrl
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => window.clearInterval(timer)
    }, [step, redirectUrl])

    const loginSwitchUrl = ticket ? `/login?redirect_to=${encodeURIComponent(`/authorize?ticket=${ticket}`)}` : '/login'

    return {
        step,
        activeStep,
        ticket,
        subjectType,
        appInfo,
        subjects,
        selectedSubject,
        redirectUrl,
        errorMessage,
        submitting,
        countdown,
        loginSwitchUrl,
        handleSubjectSelect,
        handleElevate,
        handleConfirm,
        handleAuthorize,
        handleBackToSelect,
        handleAbort
    }
}
