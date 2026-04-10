import z from 'zod'

export type ProfileType = {
    uuid: string
    player_name: string
    avatar: string
    is_primary: boolean
    status: 'normal' | 'suspended' | 'banned'
    created_at: string
    role: string
}

export const profileChangePrimary = z.object({
    profile_id: z.string()
})

export type ProfileChangePrimaryRequest = z.infer<typeof profileChangePrimary>
