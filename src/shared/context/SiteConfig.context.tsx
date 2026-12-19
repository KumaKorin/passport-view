import { siteGetPublicConfigsRequest } from '@apis/site.api'
import type { SitePublicConfigsResponse } from '@schema/api/site/response.schema'
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export const DEFAULT_SITE_LOGO_URL = 'https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png'

const SITE_CONFIG_CACHE_KEY = 'miaomc:site-configs:v1'

export const DEFAULT_SITE_CONFIGS: SitePublicConfigsResponse = {
    brand: {
        title: 'MIAOMC Passport',
        description: '',
        logo_url: '',
        announcement: ''
    },
    landing: {
        hero_subtitle: '一个账号即可访问',
        hero_title: '所有 MIAOMC 服务',
        hero_description: '安全、可信的 MIAOMC 统一鉴权服务。\n使用统一控制台来畅游生态，构建并管理您的身份。'
    },
    account: {
        allow_registration_directly: false
    }
}

const asString = (value: unknown, fallback: string): string => (typeof value === 'string' ? value : fallback)
const asBoolean = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback)

const normalizeConfigs = (raw?: Partial<SitePublicConfigsResponse> | null): SitePublicConfigsResponse => ({
    brand: {
        title: asString(raw?.brand?.title, DEFAULT_SITE_CONFIGS.brand.title),
        description: asString(raw?.brand?.description, DEFAULT_SITE_CONFIGS.brand.description),
        logo_url: asString(raw?.brand?.logo_url, DEFAULT_SITE_CONFIGS.brand.logo_url),
        announcement: asString(raw?.brand?.announcement, DEFAULT_SITE_CONFIGS.brand.announcement)
    },
    landing: {
        hero_subtitle: asString(raw?.landing?.hero_subtitle, DEFAULT_SITE_CONFIGS.landing.hero_subtitle),
        hero_title: asString(raw?.landing?.hero_title, DEFAULT_SITE_CONFIGS.landing.hero_title),
        hero_description: asString(raw?.landing?.hero_description, DEFAULT_SITE_CONFIGS.landing.hero_description)
    },
    account: {
        allow_registration_directly: asBoolean(
            raw?.account?.allow_registration_directly,
            DEFAULT_SITE_CONFIGS.account.allow_registration_directly
        )
    }
})

const readCachedSiteConfigs = (): SitePublicConfigsResponse | null => {
    try {
        const raw = window.sessionStorage.getItem(SITE_CONFIG_CACHE_KEY)
        if (!raw) return null
        return normalizeConfigs(JSON.parse(raw) as Partial<SitePublicConfigsResponse>)
    } catch {
        return null
    }
}

const writeCachedSiteConfigs = (configs: SitePublicConfigsResponse) => {
    try {
        window.sessionStorage.setItem(SITE_CONFIG_CACHE_KEY, JSON.stringify(configs))
    } catch {
        // 隐私模式或存储受限时静默忽略
    }
}

interface SiteConfigContextValue {
    config: SitePublicConfigsResponse
    loaded: boolean
    refresh: () => Promise<void>
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
    config: DEFAULT_SITE_CONFIGS,
    loaded: true,
    refresh: async () => {}
})

export const SiteConfigProvider = ({ children }: { children: ReactNode }) => {
    const [initialCached] = useState<SitePublicConfigsResponse | null>(() => readCachedSiteConfigs())
    const [config, setConfig] = useState<SitePublicConfigsResponse>(() => initialCached ?? DEFAULT_SITE_CONFIGS)
    const [loaded, setLoaded] = useState<boolean>(() => initialCached !== null)

    const refresh = useCallback(async () => {
        try {
            const res = await siteGetPublicConfigsRequest()
            if (res.success && res.data) {
                const normalized = normalizeConfigs(res.data)
                setConfig(normalized)
                writeCachedSiteConfigs(normalized)
            }
        } catch {
            // 公开配置拉取失败时静默回退至默认值，不阻塞页面正常访问
        } finally {
            setLoaded(true)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    const value = useMemo(() => ({ config, loaded, refresh }), [config, loaded, refresh])

    return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>
}

export const useSiteConfig = () => useContext(SiteConfigContext)
