import { useCallback, useEffect, useState } from 'react'

import { api, ApiError, buildQuery } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'

const SEARCH_DEBOUNCE_MS = 250

/** Daftar operasional dengan pencarian ter-debounce; filter lain ikut query server. */
export function useOperationList<T>(
    path: string,
    params: Record<string, string | null | undefined>
) {
    const query = buildQuery(params)
    const [data, setData] = useState<T[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    const reload = useCallback(() => setReloadKey((key) => key + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        const timer = window.setTimeout(() => {
            api.get<ApiEnvelope<T[]>>(`${path}${query}`, controller.signal)
                .then((response) => setData(response.data))
                .catch((cause: unknown) => {
                    if (controller.signal.aborted) return
                    setError(
                        cause instanceof ApiError
                            ? cause.message
                            : 'Gagal memuat data. Coba lagi ya.'
                    )
                })
                .finally(() => {
                    if (!controller.signal.aborted) setIsLoading(false)
                })
        }, SEARCH_DEBOUNCE_MS)

        return () => {
            window.clearTimeout(timer)
            controller.abort()
        }
    }, [path, query, reloadKey])

    return { data, isLoading, error, reload }
}
