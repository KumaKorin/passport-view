import { useSiteConfig } from '@context/SiteConfig.context'
import { useEffect } from 'react'

export const useDocumentTitle = (title: string) => {
    const { config } = useSiteConfig()
    const brandTitle = config.brand.title.trim() || 'MIAOMC Passport'

    useEffect(() => {
        const originalTitle = document.title
        document.title = `${title} - ${brandTitle}`

        return () => {
            document.title = originalTitle
        }
    }, [title, brandTitle])
}
