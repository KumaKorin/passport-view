import z from 'zod'

const profileRole = z.enum(['MEMBER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'])
const profileStatus = z.enum(['normal', 'suspended', 'banned'])

export const listProfileRouteSchema = z
    .object({
        status: profileStatus,
        uuid: z.string(),
        player_name: z.string(),
        role: profileRole,
        is_primary: z.boolean(),
        created_at: z.string(),
        avatar: z.string()
    })
    .array()

export type ListProfileResponseData = z.infer<typeof listProfileRouteSchema>

export const getProfileInfoRouteSchema = z.object({
    uuid: z.string(),
    player_name: z.string(),
    role: profileRole,
    is_primary: z.boolean(),
    created_at: z.date(),
    avatar: z.string(),
    status: profileStatus
})

export type GetProfileInfoResponseData = z.infer<typeof getProfileInfoRouteSchema>
