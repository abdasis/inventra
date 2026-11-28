import { useCallback, useEffect, useState } from 'react'

import { api, ApiError, buildQuery } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Purchase } from '@/types/domain'

const SEARCH_DELAY = 250

function useDebouncedValue<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value)

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delay)
        return () => window.clearTimeout(timer)
    }, [value, delay])

    return debounced
}

export function usePurchases() {
    const [search, setSearch] = useState('')
    const debouncedSearch = useDebouncedValue(search, SEARCH_DELAY)
    const [status, setStatus] = useState('')
    const [data, setData] = useState<Purchase[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<Purchase[]>>(
            `/purchases${buildQuery({ search: debouncedSearch.trim(), status })}`,
            controller.signal
        )
            .then((response) => {
                if (controller.signal.aborted) return
                setData(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setData([])
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat daftar pengadaan. Periksa koneksi lalu coba lagi.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [debouncedSearch, status, version])

    return { data, isLoading, error, reload, search, setSearch, status, setStatus }
}
