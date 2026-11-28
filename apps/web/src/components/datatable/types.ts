import type { ReactNode } from 'react'

export type SortDirection = 'asc' | 'desc'

export type SortState = {
    columnId: string
    direction: SortDirection
}

export type DataTableColumn<TData> = {
    id: string
    header: ReactNode
    cell: (row: TData) => ReactNode
    align?: 'left' | 'right' | 'center'
    headerClassName?: string
    cellClassName?: string
    /** Bila diisi, kolom bisa diurutkan secara client-side. */
    sortValue?: (row: TData) => string | number
    sortLabel?: string
}

export type DataTableSearch = {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    label?: string
}

export type DataTableProps<TData> = {
    columns: DataTableColumn<TData>[]
    data: TData[]
    rowKey: (row: TData) => string | number
    isLoading?: boolean
    error?: string | null
    onRetry?: () => void
    emptyState?: ReactNode
    toolbar?: ReactNode
    search?: DataTableSearch | false
    pageSize?: number
    initialSort?: SortState | null
    rowTestId?: (row: TData) => string
}

export function alignClass(align?: 'left' | 'right' | 'center') {
    if (align === 'right') return 'text-right'
    if (align === 'center') return 'text-center'
    return 'text-left'
}

export function nextSort(current: SortState | null, columnId: string): SortState | null {
    if (!current || current.columnId !== columnId) return { columnId, direction: 'asc' }
    if ((current?.direction ?? 'asc') === 'asc') return { columnId, direction: 'desc' }
    return null
}
