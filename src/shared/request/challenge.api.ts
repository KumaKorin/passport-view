import { type ChallengeRequirementResponse, type ChallengeVerifyResponse } from '@schema/api/challenge/response.schema'
import type { ChallengeAnswerRequest } from '@schema/challenge.schema'
import { requestUtil } from '@utils/request'

export const getChallengeQuestionRequest = async () => {
    const fetchResult = await requestUtil<ChallengeRequirementResponse>('/challenge', {
        method: 'GET'
    })

    return fetchResult
}

export const submitChallengeAnswerRequest = async (data: ChallengeAnswerRequest) => {
    const fetchResult = await requestUtil<ChallengeVerifyResponse>('/challenge', {
        method: 'POST',
        body: data
    })

    return fetchResult
}
