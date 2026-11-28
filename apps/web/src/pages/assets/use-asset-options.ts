import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Category, Employee, Item, Location } from '@/types/domain'
import type { AssetOptions } from '@/pages/assets/types'

const EMPTY_OPTIONS: AssetOptions = {
    categories: [],
    locations: [],
    items: [],
    employees: [],
}

/** Opsi form aset dimuat sekali; karyawan disaring aktif di klien untuk serah terima. */
export function useAssetOptions() {
    const [options, setOptions] = useState<AssetOptions>(EMPTY_OPTIONS)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        Promise.all([
            api.get<ApiEnvelope<Category[]>>('/categories', controller.signal),
            api.get<ApiEnvelope<Location[]>>('/locations', controller.signal),
            api.get<ApiEnvelope<Item[]>>('/items', controller.signal),
            api.get<ApiEnvelope<Employee[]>>('/employees', controller.signal),
        ])
            .then(([categories, locations, items, employees]) => {
                if (controller.signal.aborted) return

                setOptions({
                    categories: categories.data,
                    locations: locations.data,
                    items: items.data,
                    employees: employees.data.filter((employee) => employee.is_active),
                })
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat pilihan form. Periksa koneksi lalu coba lagi.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [version])

    return { options, isLoading, error, reload }
}
