import type { BindResponseData } from '@schema/api/bind/route.schema'
import type { PlayerBind } from '@schema/bind.schema'
import { requestUtil } from '@utils/request'

interface PlayerInfo {
    uuid: string
    name: string
}

export const registerToBind = async (
    { identifier, password, OTP }: { identifier: string; password: string; OTP?: string | null },
    player: PlayerInfo
) => {
    const bindArgs = OTP ? { email: identifier, password, OTP } : { email: identifier, password }

    return requestUtil<BindResponseData>('/bind/process-bind', {
        method: 'POST',
        data: {
            type: 'new',
            player,
            args: bindArgs
        } as PlayerBind
    })
}

export const loginToBind = async (
    { identifier, password }: { identifier: string; password: string },
    player: PlayerInfo
) => {
    return requestUtil<BindResponseData>('/bind/process-bind', {
        method: 'POST',
        data: {
            type: 'existing',
            player,
            args: {
                identifier,
                password
            }
        } as PlayerBind
    })
}
