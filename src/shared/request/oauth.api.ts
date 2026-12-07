import type {
    OAuthAuthorizeResponse,
    OAuthConsentResponse,
    OAuthSubjectsResponse
} from '@schema/api/oauth/response.schema'
import type { OAuthAuthorizeRequest, OAuthConsentRequest, OAuthSubjectsQuery } from '@schema/oauth.schema'
import { requestUtil } from '@utils/request'

export const oauthGetSubjectsRequest = async (query: OAuthSubjectsQuery) => {
    return requestUtil<OAuthSubjectsResponse>('/oauth/subjects', {
        method: 'GET',
        query
    })
}

export const oauthConsentRequest = async (data: OAuthConsentRequest) => {
    return requestUtil<OAuthConsentResponse>('/oauth/consent', {
        method: 'POST',
        body: data
    })
}

export const oauthAuthorizeRequest = async (data: OAuthAuthorizeRequest) => {
    return requestUtil<OAuthAuthorizeResponse>('/oauth/authorize', {
        method: 'POST',
        body: data
    })
}
