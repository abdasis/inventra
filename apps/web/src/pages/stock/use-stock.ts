import { useCallback, useEffect, useMemo, useState } from 'react'

import { api, ApiError, buildQuery } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Category, Employee, Item, StockBalance, StockMovement } from '@/types/domain'
import type { RecipientOption } from '@/pages/stock/types'

const SEARCH_DELAY = 250

function useDebouncedValue<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value)

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delay)
        return () => window.clearTimeout(timer)
    }, [value, delay])

    return debounced
}

export function useStock() {
    const [version, setVersion] = useState(0)

    const [search, setSearch] = useState('')
    const debouncedSearch = useDebouncedValue(search, SEARCH_DELAY)
    const [lowOnly, setLowOnly] = useState(false)
    const [category, setCategory] = useState('')

    const [balances, setBalances] = useState<StockBalance[]>([])
    const [balancesLoading, setBalancesLoading] = useState(true)
    const [balancesError, setBalancesError] = useState<string | null>(null)

    const [movementType, setMovementType] = useState('')
    const [itemFilter, setItemFilter] = useState('')
    const [movements, setMovements] = useState<StockMovement[]>([])
    const [movementsLoading, setMovementsLoading] = useState(true)
    const [movementsError, setMovementsError] = useState<string | null>(null)

    const [categoryOptions, setCategoryOptions] = useState<string[]>([])
    const [consumableItems, setConsumableItems] = useState<Item[]>([])
    const [recipients, setRecipients] = useState<RecipientOption[]>([])
    const [optionsError, setOptionsError] = useState<string | null>(null)
    const [optionsVersion, setOptionsVersion] = useState(0)

    const reload = useCallback(() => setVersion((current) => current + 1), [])
    const reloadOptions = useCallback(
        () => setOptionsVersion((current) => current + 1),
        []
    )
    const resetItemFilter = useCallback(() => setItemFilter(''), [])

    useEffect(() => {
        const controller = new AbortController()
        setBalancesLoading(true)
        setBalancesError(null)

        api.get<ApiEnvelope<StockBalance[]>>(
            `/stock${buildQuery({
                search: debouncedSearch.trim(),
                low_only: lowOnly ? 1 : undefined,
            })}`,
            controller.signal
        )
            .then((response) => {
                if (controller.signal.aborted) return
                setBalances(response.data)
                setBalancesLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setBalances([])
                setBalancesError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat saldo stok. Periksa koneksi lalu coba lagi.'
                )
                setBalancesLoading(false)
            })

        return () => controller.abort()
    }, [debouncedSearch, lowOnly, version])

    useEffect(() => {
        const controller = new AbortController()
        setMovementsLoading(true)
        setMovementsError(null)

        api.get<ApiEnvelope<StockMovement[]>>(
            `/stock/movements${buildQuery({
                movement_type: movementType,
                item_id: itemFilter,
            })}`,
            controller.signal
        )
            .then((response) => {
                if (controller.signal.aborted) return
                setMovements(response.data)
                setMovementsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setMovements([])
                setMovementsError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat riwayat pergerakan. Coba lagi ya.'
                )
                setMovementsLoading(false)
            })

        return () => controller.abort()
    }, [movementType, itemFilter, version])

    useEffect(() => {
        const controller = new AbortController()
        setOptionsError(null)

        Promise.all([
            api.get<ApiEnvelope<Item[]>>('/items', controller.signal),
            api.get<ApiEnvelope<Employee[]>>('/employees', controller.signal),
            api.get<ApiEnvelope<Category[]>>('/categories', controller.signal),
        ])
            .then(([itemsResponse, employeesResponse, categoriesResponse]) => {
                if (controller.signal.aborted) return

                setConsumableItems(
                    itemsResponse.data.filter((item) => item.item_type === 'consumable')
                )
                setCategoryOptions(
                    categoriesResponse.data
                        .map((item) => item.name)
                        .sort((first, second) => first.localeCompare(second, 'id'))
                )

                const activeEmployees = employeesResponse.data.filter(
                    (employee) => employee.is_active
                )
                const departments = Array.from(
                    new Set(
                        activeEmployees
                            .map((employee) => employee.department)
                            .filter((department): department is string => Boolean(department))
                    )
                ).sort((first, second) => first.localeCompare(second, 'id'))

                setRecipients([
                    ...departments.map((department) => ({
                        value: `dept:${department}`,
                        label: `Departemen · ${department}`,
                    })),
                    ...activeEmployees.map((employee) => ({
                        value: `emp:${employee.id}`,
                        label: `Karyawan · ${employee.name}${
                            employee.department ? ` (${employee.department})` : ''
                        }`,
                    })),
                ])
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setOptionsError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat pilihan barang dan penerima. Coba lagi ya.'
                )
            })

        return () => controller.abort()
    }, [optionsVersion])

    const filteredBalances = useMemo(
        () =>
            category === ''
                ? balances
                : balances.filter((balance) => balance.category_name === category),
        [balances, category]
    )

    return {
        balances,
        filteredBalances,
        balancesLoading,
        balancesError,
        search,
        setSearch,
        lowOnly,
        setLowOnly,
        category,
        setCategory,
        categoryOptions,
        movements,
        movementsLoading,
        movementsError,
        movementType,
        setMovementType,
        itemFilter,
        setItemFilter,
        resetItemFilter,
        consumableItems,
        recipients,
        optionsError,
        reload,
        reloadOptions,
    }
}
