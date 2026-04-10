import { type BindResponseData, bindRouteSchema } from '@schema/api/bind/route.schema'
import { type PlayerBind, playerBindSchema } from '@schema/bind.schema'
import { type RequestResult, requestUtil } from '@utils/request'
import { z } from 'zod'

const isEmptyObject = (value: unknown): value is Record<string, never> => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return false
    }

    return Object.keys(value).length === 0
}

const logBindResponseParseError = (scope: 'registerToBind' | 'loginToBind', data: unknown, issues: z.ZodIssue[]) => {
    console.error(`[${scope}] 绑定响应格式校验失败`, {
        data,
        issues
    })
}

interface BindPlayerInfo {
    uuid: string
    name: string
}

interface RegisterBindInput {
    identifier: string
    password: string
    OTP?: string | null
}

interface LoginBindInput {
    identifier: string
    password: string
}

const bindPlayerInfoSchema = z.object({
    uuid: z.string().min(1),
    name: z.string().min(1)
})

const registerBindInputSchema = z.object({
    identifier: z.email(),
    password: z.string().min(1),
    OTP: z.string().nullable().optional()
})

const loginBindInputSchema = z.object({
    identifier: z.string().min(1),
    password: z.string().min(1)
})

export const registerToBind = async (
    { identifier, password, OTP }: RegisterBindInput,
    player: BindPlayerInfo
): Promise<RequestResult<BindResponseData>> => {
    const validatedInput = registerBindInputSchema.parse({ identifier, password, OTP })
    const validatedPlayer = bindPlayerInfoSchema.parse(player)
    const bindArgs = OTP ? { email: identifier, password, OTP } : { email: identifier, password }

    const payload = playerBindSchema.parse({
        type: 'new',
        player: validatedPlayer,
        args: {
            ...bindArgs,
            email: validatedInput.identifier
        }
    } satisfies PlayerBind)

    const result = await requestUtil<unknown>('/bind/process-bind', {
        method: 'POST',
        data: payload
    })

    if (!result.success) {
        return result as RequestResult<BindResponseData>
    }

    const parsed = bindRouteSchema.safeParse(result.data)
    if (!parsed.success) {
        // Initial registration can return an empty data object while waiting for email verification.
        if (isEmptyObject(result.data)) {
            return {
                success: true,
                status: result.status,
                message: result.message
            }
        }

        logBindResponseParseError('registerToBind', result.data, parsed.error.issues)
        return { success: false, status: result.status, message: '绑定响应格式错误，请查看控制台日志' }
    }

    return { ...result, data: parsed.data }
}

export const loginToBind = async (
    { identifier, password }: LoginBindInput,
    player: BindPlayerInfo
): Promise<RequestResult<BindResponseData>> => {
    const validatedInput = loginBindInputSchema.parse({ identifier, password })
    const validatedPlayer = bindPlayerInfoSchema.parse(player)

    const payload = playerBindSchema.parse({
        type: 'existing',
        player: validatedPlayer,
        args: validatedInput
    } satisfies PlayerBind)

    const result = await requestUtil<unknown>('/bind/process-bind', {
        method: 'POST',
        data: payload
    })

    if (!result.success) {
        return result as RequestResult<BindResponseData>
    }

    const parsed = bindRouteSchema.safeParse(result.data)
    if (!parsed.success) {
        logBindResponseParseError('loginToBind', result.data, parsed.error.issues)
        return { success: false, status: result.status, message: '绑定响应格式错误，请查看控制台日志' }
    }

    return { ...result, data: parsed.data }
}
