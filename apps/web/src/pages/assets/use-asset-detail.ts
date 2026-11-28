import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { AssetDetail } from '@/pages/assets/types'

export function useAssetDetail(id: string | undefined) {
    const [detail, setDetail] = useState<AssetDetail | null>(null)
    const [isLoading, setIsLoading] = useState(Boolean(id))
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        if (!id) {
            setDetail(null)
            setIsLoading(false)
            setError('Aset tidak ditemukan.')
            return
        }

        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<AssetDetail>>(`/assets/${id}`, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return

                setDetail(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat detail aset. Periksa koneksi lalu coba lagi.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [id, version])

    return { detail, isLoading, error, reload }
}
