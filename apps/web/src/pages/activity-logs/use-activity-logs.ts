import { useCallback, useEffect, useState } from 'react'

import { api, ApiError, buildQuery } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { ActivityLog } from '@/types/domain'

const SEARCH_DELAY = 250
const LOG_LIMIT = 200

export function useActivityLogs() {
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [action, setActionState] = useState('')
    const [dateFrom, setDateFromState] = useState('')
    const [dateTo, setDateToState] = useState('')
    const [logs, setLogs] = useState<ActivityLog[]>([])
    const [actions, setActions] = useState<string[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)

    useEffect(() => {
        const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DELAY)
        return () => window.clearTimeout(timer)
    }, [search])

    useEffect(() => {
        const controller = new AbortController()

        api.get<ApiEnvelope<string[]>>('/activity-logs/actions', controller.signal)
            .then((response) => {
                if (!controller.signal.aborted) setActions(response.data)
            })
            .catch(() => {
                // Daftar aksi hanya mengisi filter; kegagalan tidak memblokir tabel.
            })

        return () => controller.abort()
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        const query = buildQuery({
            search: debouncedSearch,
            action,
            date_from: dateFrom,
            date_to: dateTo,
            limit: LOG_LIMIT,
        })

        api.get<ApiEnvelope<ActivityLog[]>>(`/activity-logs${query}`, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return
                setLogs(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat audit trail. Coba lagi ya.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [debouncedSearch, action, dateFrom, dateTo, version])

    /** Rentang terbalik ditukar agar input dan hasil tetap konsisten. */
    const setDateFrom = useCallback(
        (value: string) => {
            if (value && dateTo && value > dateTo) {
                setDateFromState(dateTo)
                setDateToState(value)
                return
            }

            setDateFromState(value)
        },
        [dateTo]
    )

    const setDateTo = useCallback(
        (value: string) => {
            if (value && dateFrom && value < dateFrom) {
                setDateToState(dateFrom)
                setDateFromState(value)
                return
            }

            setDateToState(value)
        },
        [dateFrom]
    )

    const reset = useCallback(() => {
        setSearch('')
        setDebouncedSearch('')
        setActionState('')
        setDateFromState('')
        setDateToState('')
    }, [])

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    const hasFilters = search !== '' || action !== '' || dateFrom !== '' || dateTo !== ''

    return {
        search,
        setSearch,
        action,
        setAction: setActionState,
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        actions,
        logs,
        isLoading,
        error,
        hasFilters,
        reset,
        reload,
    }
}
