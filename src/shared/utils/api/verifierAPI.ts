import type { VerifierResponseData } from '@schema/api/verifier/route.schema'
import { requestUtil } from '@utils/request'

export const verifySession = async (data: string, hash: string) => {
    return requestUtil<VerifierResponseData>('/verifier', {
        method: 'GET',
        params: { data, hash }
    })
}
