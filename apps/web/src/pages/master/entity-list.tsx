import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn, SortState } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'

type EntityListProps<TData> = {
    title: string
    description: string
    addLabel: string
    addHref?: string
    onAdd?: () => void
    addTestId: string
    search: string
    onSearchChange: (value: string) => void
    searchPlaceholder: string
    searchLabel: string
    data: TData[]
    columns: DataTableColumn<TData>[]
    rowKey: (row: TData) => string | number
    rowTestId?: (row: TData) => string
    isLoading: boolean
    error: string | null
    onRetry: () => void
    toolbar?: ReactNode
    emptyTitle: string
    emptyDescription: string
    pageSize?: number
    initialSort?: SortState | null
}

/** Kerangka daftar master: header, pencarian, tabel, dan keadaan kosong/error. */
export function EntityList<TData>({
    title,
    description,
    addLabel,
    addHref,
    onAdd,
    addTestId,
    search,
    onSearchChange,
    searchPlaceholder,
    searchLabel,
    data,
    columns,
    rowKey,
    rowTestId,
    isLoading,
    error,
    onRetry,
    toolbar,
    emptyTitle,
    emptyDescription,
    pageSize,
    initialSort,
}: EntityListProps<TData>) {
    const addContent = (
        <>
            <HugeiconsIcon icon={PlusSignIcon} />
            {addLabel}
        </>
    )

    return (
        <div className="space-y-6">
            <PageHeader
                title={title}
                description={description}
                actions={
                    addHref ? (
                        <Button asChild data-testid={addTestId}>
                            <Link to={addHref}>{addContent}</Link>
                        </Button>
                    ) : onAdd ? (
                        <Button type="button" onClick={onAdd} data-testid={addTestId}>
                            {addContent}
                        </Button>
                    ) : null
                }
            />

            <DataTable
                columns={columns}
                data={data}
                rowKey={rowKey}
                rowTestId={rowTestId}
                isLoading={isLoading}
                error={error}
                onRetry={onRetry}
                pageSize={pageSize}
                initialSort={initialSort}
                toolbar={toolbar}
                search={{
                    value: search,
                    onChange: onSearchChange,
                    placeholder: searchPlaceholder,
                    label: searchLabel,
                }}
                emptyState={<EmptyState title={emptyTitle} description={emptyDescription} />}
            />
        </div>
    )
}
