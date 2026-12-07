import { useCallback, useEffect, useState } from 'react'

export const useOtpCooldown = (defaultSeconds = 60) => {
    const [remaining, setRemaining] = useState(0)

    const startCooldown = useCallback(
        (seconds = defaultSeconds) => {
            setRemaining(Math.max(0, Math.floor(seconds)))
        },
        [defaultSeconds]
    )

    const resetCooldown = useCallback(() => {
        setRemaining(0)
    }, [])

    useEffect(() => {
        if (remaining <= 0) return

        const timer = window.setTimeout(() => {
            setRemaining((prev) => Math.max(0, prev - 1))
        }, 1000)

        return () => window.clearTimeout(timer)
    }, [remaining])

    return {
        remaining,
        isCoolingDown: remaining > 0,
        startCooldown,
        resetCooldown
    }
}
