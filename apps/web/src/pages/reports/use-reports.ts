import { useCallback, useEffect, useState } from 'react'

import { api, ApiError, buildQuery, downloadFile } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Category, Location, ReportSummary } from '@/types/domain'
import type { ReportExportKind, ReportFilters } from '@/pages/reports/types'

/** Ringkasan laporan dipakai halaman index maupun halaman cetak. */
export function useReportSummary() {
    const [summary, setSummary] = useState<ReportSummary | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<ReportSummary>>('/reports/summary', controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return
                setSummary(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat ringkasan laporan. Coba lagi ya.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [version])

    return { summary, isLoading, error, reload }
}

export function useReports() {
    const summaryState = useReportSummary()
    const [categories, setCategories] = useState<Category[]>([])
    const [locations, setLocations] = useState<Location[]>([])
    const [exporting, setExporting] = useState<ReportExportKind | null>(null)
    const [exportError, setExportError] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        Promise.all([
            api.get<ApiEnvelope<Category[]>>('/categories', controller.signal),
            api.get<ApiEnvelope<Location[]>>('/locations', controller.signal),
        ])
            .then(([categoriesResponse, locationsResponse]) => {
                if (controller.signal.aborted) return
                setCategories(categoriesResponse.data)
                setLocations(locationsResponse.data)
            })
            .catch(() => {
                // Filter ekspor bersifat opsional; ringkasan tetap bisa dipakai.
            })

        return () => controller.abort()
    }, [])

    const download = useCallback(async (kind: ReportExportKind, filters: ReportFilters) => {
        setExporting(kind)
        setExportError(null)

        try {
            if (kind === 'stock') {
                await downloadFile('/reports/stock.csv', 'inventra-stok.csv')
            } else if (kind === 'low-stock') {
                await downloadFile('/reports/stock.csv?low_only=1', 'inventra-stok-menipis.csv')
            } else if (kind === 'activity') {
                await downloadFile('/reports/activity.csv', 'inventra-aktivitas.csv')
            } else {
                const query = buildQuery({
                    status: filters.status,
                    category_id: filters.categoryId,
                    location_id: filters.locationId,
                })
                await downloadFile(`/reports/assets.csv${query}`, 'inventra-aset.csv')
            }
        } catch (caught) {
            setExportError(
                caught instanceof ApiError
                    ? caught.message
                    : 'Gagal mengunduh berkas. Periksa koneksi lalu coba lagi.'
            )
        } finally {
            setExporting(null)
        }
    }, [])

    return { ...summaryState, categories, locations, exporting, exportError, download }
}
