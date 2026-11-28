import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { PurchaseDetail } from '@/pages/purchases/types'

export function usePurchaseDetail(id: number | null) {
    const [detail, setDetail] = useState<PurchaseDetail | null>(null)
    const [isLoading, setIsLoading] = useState(id !== null)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        if (id === null) {
            setDetail(null)
            setIsLoading(false)
            return
        }

        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<PurchaseDetail>>(`/purchases/${id}`, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return
                setDetail(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setDetail(null)
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat detail pembelian. Coba lagi ya.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [id, version])

    return { detail, isLoading, error, reload }
}
