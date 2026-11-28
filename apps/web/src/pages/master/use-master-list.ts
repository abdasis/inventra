import { useEffect, useState } from 'react'

import { ApiError, api, buildQuery } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import { useDebouncedValue } from '@/pages/master/use-debounced-value'

const FALLBACK_MESSAGE = 'Gagal memuat data. Coba lagi ya.'

/** Daftar master dengan pencarian server yang di-debounce 250 ms. */
export function useMasterList<TData>(path: string) {
    const [search, setSearch] = useState('')
    const debouncedSearch = useDebouncedValue(search, 250)
    const [data, setData] = useState<TData[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadToken, setReloadToken] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        const term = debouncedSearch.trim()

        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<TData[]>>(`${path}${buildQuery({ search: term })}`, controller.signal)
            .then((payload) => setData(payload.data))
            .catch((requestError: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    requestError instanceof ApiError ? requestError.message : FALLBACK_MESSAGE
                )
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false)
            })

        return () => controller.abort()
    }, [path, debouncedSearch, reloadToken])

    return {
        search,
        setSearch,
        data,
        isLoading,
        error,
        reload: () => setReloadToken((token) => token + 1),
    }
}
