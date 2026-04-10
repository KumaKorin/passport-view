import type { AuthLoginResponse } from '@schema/api/auth/route.schema'
import { login as loginAPI } from '@utils/api/authAPI'
import { useState } from 'react'

type AuthLoginStage = 'idle' | 'loading' | 'success' | 'error'

export const useUserLoginAPI = () => {
    const [stage, setStage] = useState<AuthLoginStage>('idle')
    const [data, setData] = useState<AuthLoginResponse | null>(null)
    const [error, setError] = useState<string | null>(null)

    const login = async (identifier: string, password: string) => {
        if (!identifier || !password) return

        setStage('loading')
        setData(null)
        setError(null)

        try {
            const res = await loginAPI({ username: identifier, password })
            if (res.success && res.data) {
                setStage('success')
                setData(res.data)
                setError(null)
            } else {
                setStage('error')
                setData(null)
                setError(res.message || 'Login failed. Please try again.')
            }
        } catch (err) {
            setStage('error')
            setData(null)
            setError('Login failed. Please try again.')
            console.error('Login error:', err)
        }
    }

    return { login, stage, data, error }
}
