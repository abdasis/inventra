import { useEffect, useState } from 'react'

import { ApiError, api } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'

/** Memuat satu baris master berdasarkan path detail. */
export function useMasterRecord<TData>(path: string) {
    const [data, setData] = useState<TData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadToken, setReloadToken] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<TData>>(path, controller.signal)
            .then((payload) => setData(payload.data))
            .catch((requestError: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    requestError instanceof ApiError
                        ? requestError.message
                        : 'Gagal memuat data. Coba lagi ya.'
                )
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false)
            })

        return () => controller.abort()
    }, [path, reloadToken])

    return {
        data,
        isLoading,
        error,
        reload: () => setReloadToken((token) => token + 1),
    }
}
