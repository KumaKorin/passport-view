import type { VerifierQuery } from '@schema/verifier.schema'
import { requestUtil } from '@utils/request'

export const verifierRequest = async (data: VerifierQuery) => {
    const fetchResult = await requestUtil('/verifier', {
        method: 'GET',
        query: data
    })
    return fetchResult
}
