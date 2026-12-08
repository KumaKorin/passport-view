export type OAuthScope =
    | 'passport:identity:none'
    | 'passport:identity:basic'
    | 'passport:identity:full'
    | 'passport:identity:email'
    | 'passport:identity:real_id'

export interface OAuthScopeOption {
    value: OAuthScope
    category: 'level' | 'extension'
    title: string
    description: string
    tag: string
    accessLabel: string
    sensitivity: 'low' | 'medium' | 'high'
}

export const DEFAULT_OAUTH_SCOPES: OAuthScope[] = ['passport:identity:none']

export const OAUTH_SCOPE_OPTIONS: OAuthScopeOption[] = [
    {
        value: 'passport:identity:none',
        category: 'level',
        title: '基础登录验证',
        description: '仅验证登录身份，不读取额外资料。',
        tag: '必要',
        accessLabel: '基础验证',
        sensitivity: 'low'
    },
    {
        value: 'passport:identity:basic',
        category: 'level',
        title: '访问您的基本信息',
        description: '允许应用访问您的基础身份信息。',
        tag: '必要',
        accessLabel: '只读访问',
        sensitivity: 'low'
    },
    {
        value: 'passport:identity:full',
        category: 'level',
        title: '访问您的完整信息',
        description: '允许应用访问您的完整身份与角色信息。',
        tag: '必要',
        accessLabel: '只读访问',
        sensitivity: 'medium'
    },
    {
        value: 'passport:identity:email',
        category: 'extension',
        title: '获取绑定邮箱',
        description: '允许应用获取您的绑定邮箱地址。',
        tag: '敏感',
        accessLabel: '只读访问',
        sensitivity: 'medium'
    },
    {
        value: 'passport:identity:real_id',
        category: 'extension',
        title: '获取真实标识',
        description: '允许应用获取您的真实原始标识。',
        tag: '敏感',
        accessLabel: '只读访问',
        sensitivity: 'high'
    }
]

export const OAUTH_SCOPE_MAP: Record<OAuthScope, OAuthScopeOption> = OAUTH_SCOPE_OPTIONS.reduce(
    (acc, item) => {
        acc[item.value] = item
        return acc
    },
    {} as Record<OAuthScope, OAuthScopeOption>
)

const LEVEL_SCOPES: ReadonlySet<string> = new Set<OAuthScope>([
    'passport:identity:none',
    'passport:identity:basic',
    'passport:identity:full'
])

export const getScopeDisplayInfo = (scope: string): Omit<OAuthScopeOption, 'value'> & { value: string } => {
    if (scope in OAUTH_SCOPE_MAP) {
        return OAUTH_SCOPE_MAP[scope as OAuthScope]
    }
    return {
        value: scope,
        category: 'extension',
        title: scope,
        description: '允许应用访问该项权限数据。',
        tag: '扩展',
        accessLabel: '只读访问',
        sensitivity: 'low'
    }
}

export const resolveOAuthScopeMutex = (current: string[], toggled: string): string[] => {
    const exists = current.includes(toggled)

    if (LEVEL_SCOPES.has(toggled)) {
        const extensions = current.filter((item) => !LEVEL_SCOPES.has(item))
        if (exists) {
            return extensions.length > 0 ? extensions : [...DEFAULT_OAUTH_SCOPES]
        }
        return [toggled, ...extensions]
    }

    if (exists) {
        const next = current.filter((item) => item !== toggled)
        return next.length > 0 ? next : [...DEFAULT_OAUTH_SCOPES]
    }

    return [...current, toggled]
}

export const SUBJECT_TYPE_META: Record<'user' | 'profile', { label: string; shortLabel: string; description: string }> =
    {
        profile: {
            label: '身份级 (Profile)',
            shortLabel: '身份级',
            description: '用户选择一个玩家身份进行授权'
        },
        user: {
            label: '账号级 (User)',
            shortLabel: '账号级',
            description: '直接以 Passport 账号进行授权'
        }
    }
