import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { TablePagination } from '@/components/datatable/table-pagination'
import { TableToolbar } from '@/components/datatable/table-toolbar'
import {
    alignClass,
    nextSort,
    type DataTableColumn,
    type DataTableProps,
    type SortState,
} from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

const SKELETON_ROWS = 5
const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' })

function SortIndicator({ direction }: { direction?: 'asc' | 'desc' }) {
    if (!direction) {
        return <HugeiconsIcon icon={UnfoldMoreIcon} size={14} aria-hidden className="text-muted-foreground/60" />
    }

    return (
        <HugeiconsIcon
            icon={direction === 'asc' ? ArrowUp01Icon : ArrowDown01Icon}
            size={14}
            aria-hidden
            className="text-foreground"
        />
    )
}

function SkeletonRows({ columnCount }: { columnCount: number }) {
    return (
        <>
            {Array.from({ length: SKELETON_ROWS }, (_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                    {Array.from({ length: columnCount }, (__, cellIndex) => (
                        <TableCell key={`skeleton-cell-${cellIndex}`}>
                            <Skeleton className="h-4 w-full" />
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    )
}

function EmptyRow({
    columnCount,
    emptyState,
}: {
    columnCount: number
    emptyState?: ReactNode
}) {
    return (
        <TableRow>
            <TableCell colSpan={columnCount} className="p-0">
                {emptyState ?? (
                    <EmptyState
                        title="Belum ada data"
                        description="Data akan muncul di sini setelah tersedia."
                    />
                )}
            </TableCell>
        </TableRow>
    )
}

export function DataTable<TData>({
    columns,
    data,
    rowKey,
    isLoading = false,
    error,
    onRetry,
    emptyState,
    toolbar,
    search,
    pageSize = 10,
    initialSort = null,
    rowTestId,
}: DataTableProps<TData>) {
    const [page, setPage] = useState(1)
    const [perPage, setPerPage] = useState(pageSize)
    const [sort, setSort] = useState<SortState | null>(initialSort)

    useEffect(() => {
        setPage(1)
    }, [data.length])

    const sortedData = useMemo(() => {
        if (!sort) return data

        const column = columns.find((entry) => entry.id === sort.columnId)
        if (!column?.sortValue) return data

        const read = column.sortValue
        const direction = sort.direction === 'asc' ? 1 : -1

        return [...data].sort((first, second) => {
            const left = read(first)
            const right = read(second)

            if (typeof left === 'number' && typeof right === 'number') {
                return (left - right) * direction
            }

            return collator.compare(String(left), String(right)) * direction
        })
    }, [columns, data, sort])

    const lastPage = Math.max(Math.ceil(sortedData.length / perPage), 1)
    const currentPage = Math.min(page, lastPage)
    const pagedData = useMemo(
        () => sortedData.slice((currentPage - 1) * perPage, currentPage * perPage),
        [currentPage, perPage, sortedData]
    )

    const isRefreshing = isLoading && data.length > 0

    const handleSort = (column: DataTableColumn<TData>) => {
        if (!column.sortValue) return
        setSort((current) => nextSort(current, column.id))
    }

    return (
        <div className="space-y-3">
            <TableToolbar search={search} toolbar={toolbar} isRefreshing={isRefreshing} />

            <Card className="gap-0 overflow-hidden [--card-spacing:0px]">
                {error ? (
                    <ErrorState description={error} onRetry={onRetry} />
                ) : (
                    <div className="w-full overflow-x-auto">
                        <Table aria-busy={isLoading || undefined}>
                        <TableHeader>
                            <TableRow>
                                {columns.map((column) => {
                                    const direction = sort?.columnId === column.id ? sort.direction : undefined
                                    const isSortable = Boolean(column.sortValue)

                                    return (
                                        <TableHead
                                            key={column.id}
                                            scope="col"
                                            aria-sort={
                                                direction === 'asc'
                                                    ? 'ascending'
                                                    : direction === 'desc'
                                                      ? 'descending'
                                                      : undefined
                                            }
                                            className={cn(alignClass(column.align), column.headerClassName)}
                                        >
                                            {isSortable ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleSort(column)}
                                                    aria-label={`Urutkan ${column.sortLabel ?? column.id}`}
                                                    className={cn(
                                                        'inline-flex min-h-10 w-full items-center gap-1 rounded-sm transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] max-md:min-h-11 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                                                        column.align === 'right' && 'justify-end',
                                                        column.align === 'center' && 'justify-center'
                                                    )}
                                                >
                                                    {column.header}
                                                    <SortIndicator direction={direction} />
                                                </button>
                                            ) : (
                                                column.header
                                            )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {isLoading && data.length === 0 ? (
                                <SkeletonRows columnCount={columns.length} />
                            ) : (
                                pagedData.map((row) => (
                                    <TableRow key={rowKey(row)} data-testid={rowTestId?.(row)}>
                                        {columns.map((column) => (
                                            <TableCell
                                                key={column.id}
                                                className={cn(alignClass(column.align), column.cellClassName)}
                                            >
                                                {column.cell(row)}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            )}

                            {!isLoading && sortedData.length === 0 ? (
                                <EmptyRow columnCount={columns.length} emptyState={emptyState} />
                            ) : null}
                        </TableBody>
                    </Table>
                    </div>
                )}
            </Card>

            <TablePagination
                page={currentPage}
                perPage={perPage}
                total={sortedData.length}
                disabled={isLoading}
                onPageChange={setPage}
                onPerPageChange={(nextPerPage) => {
                    setPerPage(nextPerPage)
                    setPage(1)
                }}
            />
        </div>
    )
}
