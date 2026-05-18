const MCAVATAR_URL = import.meta.env.VITE_MCAVATAR_URL || 'https://api.miaomc.cn/mcavatar/mchead?player={uuid}'

export const DEFAULT_AVATAR_URL =
    import.meta.env.VITE_DEFAULT_AVATAR_URL || 'https://i1.mcobj.com/imgb/u1/20260518_6a0ac80501a8f.png'

export const getProfileAvatar = (uuid: string): string => {
    return MCAVATAR_URL.replace('{uuid}', uuid)
}
