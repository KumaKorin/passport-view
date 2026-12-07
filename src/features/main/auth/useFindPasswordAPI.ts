import { authFindPasswordRequest } from '@apis/auth.api'
import { useToast } from '@ui/Toast.ui'
import { useCallback, useState } from 'react'
import z from 'zod'

type FindPasswordStage = 'idle' | 'loading' | 'success' | 'error'

const PASSWORD_ALLOWED_REGEX = /^[a-zA-Z0-9!@#$%^&*()_+\-=.]+$/
const PASSWORD_CHAR_TYPES = [/[a-z]/, /[A-Z]/, /[0-9]/, /[!@#$%^&*()_+\-=.]/]

const detectIdentifierType = (value: string): 'email' | 'username' => {
    return z.email().safeParse(value).success ? 'email' : 'username'
}

const validateNewPassword = (password: string): string | null => {
    if (password.length < 8 || password.length > 64) {
        return '新密码长度需在 8 至 64 位之间'
    }

    if (!PASSWORD_ALLOWED_REGEX.test(password)) {
        return '新密码仅支持字母、数字及 !@#$%^&*()_+-=. 符号，且不能包含空格'
    }

    const typeCount = PASSWORD_CHAR_TYPES.reduce((count, pattern) => {
        return pattern.test(password) ? count + 1 : count
    }, 0)

    if (typeCount < 3) {
        return '新密码强度不足，请至少包含大小写字母、数字、符号中的 3 种'
    }

    return null
}

const mapFindPasswordError = (message?: string, fallback = '找回密码请求失败，请稍后重试'): string => {
    if (!message) return fallback

    if (message.includes('Too many password reset attempts')) {
        return '密码重置尝试次数过多，请稍后再试'
    }
    if (message.includes('Too many requests')) {
        return '操作过于频繁，请稍后再试'
    }
    if (message.includes('OTP is incorrect')) {
        return '验证码错误，请检查后重试'
    }
    if (message.includes('OTP is invalid or has expired')) {
        return '验证码无效或已过期，请重新获取'
    }
    if (message.includes('Password is too weak')) {
        return '新密码强度不足，请至少包含大小写字母、数字、符号中的 3 种'
    }
    if (message.includes('Invalid password length')) {
        return '新密码长度需在 8 至 64 位之间'
    }
    if (message.includes('Invalid password characters')) {
        return '新密码仅支持字母、数字及 !@#$%^&*()_+-=. 符号，且不能包含空格'
    }
    if (message.includes('Failed to send email')) {
        return '验证邮件发送失败，请稍后重试'
    }

    return message || fallback
}

export const useFindPasswordAPI = () => {
    const [stage, setStage] = useState<FindPasswordStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const { showError } = useToast()

    const clearError = useCallback(() => {
        setError(null)
    }, [])

    const reset = useCallback(() => {
        setStage('idle')
        setError(null)
    }, [])

    const requestOtp = useCallback(
        async (value: string, newPassword: string, confirmPassword: string): Promise<boolean> => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                const message = '请输入邮箱或用户名'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            if (trimmedValue.length > 64) {
                const message = '账号长度不能超过 64 个字符'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            const passwordError = validateNewPassword(newPassword)
            if (passwordError) {
                setError(passwordError)
                showError(passwordError, { position: 'top-center' })
                return false
            }

            if (newPassword !== confirmPassword) {
                const message = '两次输入的新密码不一致'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            setStage('loading')
            setError(null)

            try {
                const res = await authFindPasswordRequest({
                    identifier: detectIdentifierType(trimmedValue),
                    value: trimmedValue,
                    new_password: newPassword
                })

                if (res.success && res.data && 'sent_otp' in res.data && res.data.sent_otp) {
                    setStage('idle')
                    return true
                }

                const message = mapFindPasswordError(res.message, '发送验证码失败，请稍后重试')
                setStage('error')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            } catch (err) {
                console.error('Find password request OTP error:', err)
                const message = '发送验证码失败，请稍后重试'
                setStage('error')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }
        },
        [showError]
    )

    const confirmReset = useCallback(
        async (value: string, newPassword: string, otp: string): Promise<boolean> => {
            const trimmedValue = value.trim()
            const trimmedOtp = otp.trim()

            if (!trimmedOtp) {
                const message = '请输入邮箱验证码'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            if (trimmedOtp.length > 16) {
                const message = '验证码格式不正确'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            setStage('loading')
            setError(null)

            try {
                const res = await authFindPasswordRequest({
                    identifier: detectIdentifierType(trimmedValue),
                    value: trimmedValue,
                    new_password: newPassword,
                    otp: trimmedOtp
                })

                if (res.success && res.data && 'sent_otp' in res.data && res.data.sent_otp) {
                    const message = '验证码错误或已过期，请核对账号信息后重试'
                    setStage('error')
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                if (res.success) {
                    setStage('success')
                    return true
                }

                const message = mapFindPasswordError(res.message, '重置密码失败，请稍后重试')
                setStage('error')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            } catch (err) {
                console.error('Find password confirm reset error:', err)
                const message = '重置密码失败，请稍后重试'
                setStage('error')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }
        },
        [showError]
    )

    return {
        stage,
        error,
        requestOtp,
        confirmReset,
        clearError,
        reset
    }
}
