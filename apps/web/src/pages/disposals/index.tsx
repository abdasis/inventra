import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/date'
import { formatCurrency } from '@/lib/format'
import { useAuth } from '@/lib/auth'
import { SuccessAlert } from '@/pages/shared/form-alert'
import { useOperationList } from '@/pages/operations/use-operation-list'
import type { Disposal } from '@/types/domain'

export default function DisposalsPage() {
    const { isAdmin } = useAuth()
    const location = useLocation()
    const [search, setSearch] = useState('')
    const [success] = useState<string | null>(
        (location.state as { message?: string } | null)?.message ?? null
    )

    const list = useOperationList<Disposal>('/disposals', { search: search.trim() })

    const columns: DataTableColumn<Disposal>[] = [
        {
            id: 'asset',
            header: 'Aset',
            sortLabel: 'kode aset',
            sortValue: (row) => row.asset_code,
            cell: (row) => (
                <div className="min-w-0">
                    <span className="block truncate text-sm font-medium">{row.asset_name}</span>
                    <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {row.asset_code}
                    </span>
                </div>
            ),
        },
        {
            id: 'category',
            header: 'Kategori',
            sortLabel: 'kategori',
            sortValue: (row) => row.category_name ?? '',
            cell: (row) => row.category_name ?? '—',
        },
        {
            id: 'date',
            header: 'Tanggal',
            sortLabel: 'tanggal penghapusan',
            sortValue: (row) => row.disposal_date,
            cell: (row) => formatDate(row.disposal_date),
        },
        {
            id: 'method',
            header: 'Metode',
            sortLabel: 'metode',
            sortValue: (row) => row.method,
            cell: (row) => <Badge variant="neutral">{row.method_label}</Badge>,
        },
        {
            id: 'book-value',
            header: 'Nilai buku',
            align: 'right',
            sortLabel: 'nilai buku',
            sortValue: (row) => row.book_value ?? 0,
            cell: (row) => (
                <span className="tabular-nums">
                    {row.book_value_formatted || formatCurrency(row.book_value)}
                </span>
            ),
        },
        {
            id: 'reason',
            header: 'Alasan',
            cell: (row) => (
                <span className="block max-w-[220px] truncate" title={row.reason}>
                    {row.reason}
                </span>
            ),
        },
        {
            id: 'approved',
            header: 'Disetujui',
            sortLabel: 'nama penyetuju',
            sortValue: (row) => row.approved_by_name ?? '',
            cell: (row) => row.approved_by_name ?? '—',
        },
        {
            id: 'executor',
            header: 'Pelaksana',
            sortLabel: 'nama pelaksana',
            sortValue: (row) => row.executed_by_name ?? '',
            cell: (row) => row.executed_by_name ?? '—',
        },
    ]

    return (
        <div className="space-y-6">
            <PageHeader
                title="Penghapusan Aset"
                description="Aset yang dikeluarkan dari daftar aktif. Catatan penghapusan bersifat final."
                actions={
                    isAdmin ? (
                        <Button asChild size="sm">
                            <Link to="/disposals/new" data-testid="disposal-create">
                                <HugeiconsIcon icon={PlusSignIcon} strokeWidth={1.8} />
                                Catat penghapusan
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            {success ? <SuccessAlert testId="disposal-success">{success}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={list.data}
                rowKey={(row) => row.id}
                rowTestId={(row) => `disposal-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari aset atau alasan',
                }}
                emptyState={
                    <EmptyState
                        title={search ? 'Tidak ada penghapusan' : 'Belum ada penghapusan'}
                        description={
                            search
                                ? 'Coba ubah kata kunci pencarian.'
                                : 'Catat penghapusan aset dari tombol di kanan atas.'
                        }
                    />
                }
            />
        </div>
    )
}
