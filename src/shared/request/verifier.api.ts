import type { VerifierResponse } from '@schema/api/verifier/response.schema'
import type { VerifierQuery } from '@schema/verifier.schema'
import { requestUtil } from '@utils/request'

export const verifierRequest = async (data: VerifierQuery) => {
    const fetchResult = await requestUtil<VerifierResponse>('/verifier', {
        method: 'GET',
        query: data
    })
    return fetchResult
}
