import { type VerifierResponseData, VerifierSchema as verifierResponseSchema } from '@schema/api/verifier/route.schema'
import { VerifierSchema as verifierRequestSchema } from '@schema/verifier.schema'
import { type RequestResult, requestUtil } from '@utils/request'

export const verifySession = async (data: string, hash: string): Promise<RequestResult<VerifierResponseData>> => {
    const validatedQuery = verifierRequestSchema.parse({ data, hash })

    const result = await requestUtil<unknown>('/verifier', {
        method: 'GET',
        params: validatedQuery
    })

    if (!result.success) {
        return result as RequestResult<VerifierResponseData>
    }

    const parsed = verifierResponseSchema.safeParse(result.data)
    if (!parsed.success) {
        return { success: false, status: result.status, message: '验证响应格式错误' }
    }

    return { ...result, data: parsed.data }
}
