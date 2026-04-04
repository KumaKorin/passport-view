import { useMemo } from 'react'
import { useLocation } from 'react-router'

/**
 * @function useQueryObject - A custom React hook that parses the query string from the URL and returns it as an object.
 * @returns {Object} An object containing key-value pairs from the query string.
 */
export const useQueryObject = () => {
    const { search } = useLocation()
    return useMemo(() => Object.fromEntries(new URLSearchParams(search)), [search])
}
