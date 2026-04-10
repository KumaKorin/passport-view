import z from 'zod'

export const authLoginSchema = z.object({
    user: z.object({
        uid: z.string(),
        username: z.string(),
        email: z.string().email(),
        created_at: z.string(),
        last_login: z.string()
    }),
    session: z.object({
        expiresAt: z.string(),
        isPrimary: z.boolean(),
        profile: z
            .object({
                profile_uuid: z.string(),
                profile_name: z.string(),
                profile_scope: z.array(z.string()),
                is_primary: z.boolean()
            })
            .optional()
    })
})

export const authLogoutResponseSchema = z.object({
    logout_all: z.boolean().optional()
})

export type AuthLoginResponse = z.infer<typeof authLoginSchema>
export type AuthLogoutResponse = z.infer<typeof authLogoutResponseSchema>

export const authMeResponseSchema = z.object({
    id: z.string(),
    status: z.string(),
    status_reason: z.string().nullable(),
    email: z.string().email(),
    username: z.string(),
    display_name: z.string(),
    global_role: z.string(),
    created_at: z.string(),
    last_login_at: z.string().nullable(),
    primary_profile: z
        .object({
            profile_uuid: z.string(),
            profile_name: z.string(),
            profile_scope: z.array(z.string()),
            is_primary: z.boolean()
        })
        .optional()
})

export type AuthMeResponse = z.infer<typeof authMeResponseSchema>
