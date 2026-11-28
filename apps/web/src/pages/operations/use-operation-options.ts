import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Asset, Employee, Location } from '@/types/domain'

export type AssetOptionMode = 'available' | 'not-disposed' | 'all'

export const CONDITION_OPTIONS = [
    { value: 'new', label: 'Sangat Baik (Baru)' },
    { value: 'good', label: 'Baik (Normal)' },
    { value: 'fair', label: 'Cukup (Ada Aus)' },
    { value: 'damaged', label: 'Rusak' },
]

export const MAINTENANCE_TYPE_OPTIONS = [
    { value: 'preventive', label: 'Preventif' },
    { value: 'corrective', label: 'Korektif' },
    { value: 'inspection', label: 'Inspeksi' },
]

export const DISPOSAL_METHOD_OPTIONS = [
    { value: 'sold', label: 'Dijual' },
    { value: 'donated', label: 'Disumbangkan' },
    { value: 'destroyed', label: 'Dimusnahkan' },
    { value: 'written_off', label: 'Dihapusbukukan' },
]

export function assetOptions(assets: Asset[], mode: AssetOptionMode) {
    return assets
        .filter((asset) => {
            if (mode === 'available') return asset.status === 'available'
            if (mode === 'not-disposed') return asset.status !== 'disposed'
            return true
        })
        .map((asset) => ({
            value: String(asset.id),
            label: `${asset.asset_code} — ${asset.name}`,
        }))
}

/** Opsi aset, lokasi, dan karyawan aktif untuk seluruh modul operasional. */
export function useOperationOptions() {
    const [assets, setAssets] = useState<Asset[]>([])
    const [locations, setLocations] = useState<Location[]>([])
    const [employees, setEmployees] = useState<Employee[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    const reload = useCallback(() => setReloadKey((key) => key + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        Promise.all([
            api.get<ApiEnvelope<Asset[]>>('/assets', controller.signal),
            api.get<ApiEnvelope<Location[]>>('/locations', controller.signal),
            api.get<ApiEnvelope<Employee[]>>('/employees', controller.signal),
        ])
            .then(([assetResponse, locationResponse, employeeResponse]) => {
                setAssets(assetResponse.data)
                setLocations(locationResponse.data)
                setEmployees(employeeResponse.data.filter((employee) => employee.is_active))
            })
            .catch((cause: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    cause instanceof ApiError
                        ? cause.message
                        : 'Gagal memuat pilihan data. Coba lagi ya.'
                )
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false)
            })

        return () => controller.abort()
    }, [reloadKey])

    return { assets, locations, employees, isLoading, error, reload }
}
