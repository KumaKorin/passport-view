export const SITE_OPTION_KEYS = [
    'site.brand.title',
    'site.brand.description',
    'site.brand.logoUrl',
    'site.brand.announcement',
    'site.landing.heroSubtitle',
    'site.landing.heroTitle',
    'site.landing.heroDescription',
    'site.account.allowRegistrationDirectly'
] as const

export type SiteOptionKey = (typeof SITE_OPTION_KEYS)[number]
