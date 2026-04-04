import { readStorage } from '@hooks/useStorage'
import type { BindResponseData } from '@schema/api/bind/route.schema'
import type { PlayerBind } from '@schema/bind.schema'
import { requestUtil } from '@utils/request'
import { useCallback, useState } from 'react'
import z from 'zod'

interface BindAPIProps {
    type: 'new' | 'login'
    identifier: string
    password: string
    OTP?: string | null
}

type RegisterStage = 'idle' | 'loading' | 'success' | 'error'

const registerToBind = async (
    { identifier, password, OTP }: BindAPIProps,
    { uuid, name }: { uuid: string; name: string }
) => {
    if (!identifier || !password) return

    const bindArgs = OTP ? { email: identifier, password, OTP } : { email: identifier, password }

    try {
        const res = await requestUtil<BindResponseData>('/bind/process-bind', {
            method: 'POST',
            data: {
                type: 'new',
                player: {
                    uuid: uuid,
                    name: name
                },
                args: bindArgs
            } as PlayerBind
        })
        return res
    } catch (err) {
        console.error('Register error:', err)
    }
}

const loginToBind = async (
    { identifier, password }: { identifier: string; password: string },
    { uuid, name }: { uuid: string; name: string }
) => {
    if (!identifier || !password) return
    try {
        const res = await requestUtil<BindResponseData>('/bind/process-bind', {
            method: 'POST',
            data: {
                type: 'existing',
                player: {
                    uuid: uuid,
                    name: name
                },
                args: {
                    identifier,
                    password
                }
            } as PlayerBind
        })
        return res
    } catch (err) {
        console.error('Login error:', err)
    }
}

export const useBindAPI = () => {
    const [stage, setStage] = useState<RegisterStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const [resData, setResData] = useState<BindResponseData | null>(null)
    const bindContext = readStorage('playerBindInfo') as { playerUUID?: string; playerName?: string } | null

    const submitBind = useCallback(
        async ({ type, identifier, password, OTP }: BindAPIProps) => {
            const playerUUID = bindContext?.playerUUID
            const playerName = bindContext?.playerName

            if (!playerUUID || !playerName) {
                setStage('error')
                setError('缺少绑定上下文，请重新开始绑定流程')
                return false
            }

            if (type === 'new') {
                const isIdentifierEmail = z.string().email().safeParse(identifier).success
                if (!isIdentifierEmail) {
                    setStage('error')
                    setError('请输入有效的邮箱地址')
                    return false
                }
            }

            setStage('loading')
            setError(null)
            setResData(null)

            try {
                const res =
                    type === 'new'
                        ? await registerToBind(
                              { type, identifier, password, OTP },
                              { uuid: playerUUID, name: playerName }
                          )
                        : await loginToBind({ identifier, password }, { uuid: playerUUID, name: playerName })

                if (res?.success && res.data) {
                    setStage('success')
                    setResData(res.data)
                    return true
                }

                setStage('error')
                setError(type === 'new' ? '注册绑定失败，请重试' : '登录绑定失败，请重试')
                return false
            } catch (err) {
                setStage('error')
                setError(type === 'new' ? '注册绑定失败，请重试' : '登录绑定失败，请重试')
                console.error('Bind request error:', err)
                return false
            }
        },
        [bindContext]
    )

    const reset = useCallback(() => {
        setStage('idle')
        setError(null)
        setResData(null)
    }, [])

    return { stage, error, resData, submitBind, reset }
}
