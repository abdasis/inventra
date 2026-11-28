import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type {
    Asset,
    AssetMovement,
    Category,
    DashboardStats,
    Location,
    StatsResponse,
} from '@/types/domain'

export type DashboardData = {
    stats: DashboardStats
    movements: AssetMovement[]
    assets: Asset[]
    categories: Category[]
    locations: Location[]
}

export function useDashboard() {
    const [data, setData] = useState<DashboardData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        Promise.all([
            api.get<StatsResponse>('/stats', controller.signal),
            api.get<ApiEnvelope<Asset[]>>('/assets', controller.signal),
            api.get<ApiEnvelope<Category[]>>('/categories', controller.signal),
            api.get<ApiEnvelope<Location[]>>('/locations', controller.signal),
        ])
            .then(([statsResponse, assetsResponse, categoriesResponse, locationsResponse]) => {
                if (controller.signal.aborted) return

                setData({
                    stats: statsResponse.data.stats,
                    movements: statsResponse.data.recent_movements,
                    assets: assetsResponse.data,
                    categories: categoriesResponse.data,
                    locations: locationsResponse.data,
                })
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat data dasbor. Periksa koneksi lalu coba lagi.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [version])

    return { data, isLoading, error, reload }
}
