export const insertStorage = (
    key: string,
    data: Record<string, string | number | boolean>,
    expireAt?: number | null
) => {
    try {
        const storage = window.localStorage
        storage.setItem(key, JSON.stringify({ ...data, expireAt }))
        return true
    } catch (error) {
        console.error('Error occurred while setting storage item:', error)
        return false
    }
}

export const readStorage = <T extends Record<string, string | number | boolean>>(key: string): T | null => {
    try {
        const storage = window.localStorage
        const item = storage.getItem(key)

        if (item) {
            const parsedItem = JSON.parse(item)
            if (parsedItem.expireAt && Date.now() > parsedItem.expireAt) {
                storage.removeItem(key)
                return null
            }
            return parsedItem as T
        }
        return null
    } catch (error) {
        console.error('Error occurred while reading storage item:', error)
        return null
    }
}
