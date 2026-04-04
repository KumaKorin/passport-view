type ConfigItems = 'API_ENDPOINT'

export const getConfig = <T extends string | number | boolean>(
    envItem: ConfigItems,
    defaultValue?: T
): T | undefined => {
    const envValue = import.meta.env[`VITE_${envItem}`]

    if (envValue === undefined || envValue === '') {
        console.warn(`Environment variable ${envItem} is not set. Using default value: ${defaultValue}`)
        return defaultValue
    }

    return envValue as unknown as T
}
