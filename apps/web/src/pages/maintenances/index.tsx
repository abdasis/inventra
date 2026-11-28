import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { MaintenanceStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/date'
import { formatCurrency } from '@/lib/format'
import { useAuth } from '@/lib/auth'
import { SuccessAlert } from '@/pages/shared/form-alert'
import { MaintenanceCompleteDialog, type MaintenanceCompletePayload } from '@/pages/maintenances/complete-dialog'
import { useOperationList } from '@/pages/operations/use-operation-list'
import type { Maintenance } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'ongoing', label: 'Sedang dikerjakan' },
    { value: 'completed', label: 'Selesai' },
]

export default function MaintenancesPage() {
    const { isAdmin } = useAuth()
    const location = useLocation()
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [completeRow, setCompleteRow] = useState<Maintenance | null>(null)
    const [success, setSuccess] = useState<string | null>(
        (location.state as { message?: string } | null)?.message ?? null
    )

    const list = useOperationList<Maintenance>('/maintenances', {
        search: search.trim(),
        status: status || null,
    })

    const hasFilters = search !== '' || status !== ''

    const resetFilters = () => {
        setSearch('')
        setStatus('')
    }

    const columns: DataTableColumn<Maintenance>[] = [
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
            id: 'type',
            header: 'Jenis',
            sortLabel: 'jenis pemeliharaan',
            sortValue: (row) => row.maintenance_type,
            cell: (row) => row.maintenance_type_label,
        },
        {
            id: 'date',
            header: 'Tanggal',
            sortLabel: 'tanggal pemeliharaan',
            sortValue: (row) => row.maintenance_date,
            cell: (row) => formatDate(row.maintenance_date),
        },
        {
            id: 'vendor',
            header: 'Vendor',
            sortLabel: 'vendor',
            sortValue: (row) => row.vendor ?? '',
            cell: (row) => row.vendor ?? '—',
        },
        {
            id: 'cost',
            header: 'Biaya',
            align: 'right',
            sortLabel: 'biaya',
            sortValue: (row) => row.cost,
            cell: (row) => (
                <span className="tabular-nums">
                    {row.cost_formatted || formatCurrency(row.cost)}
                </span>
            ),
        },
        {
            id: 'next',
            header: 'Jadwal berikut',
            sortLabel: 'jadwal berikutnya',
            sortValue: (row) => row.next_schedule ?? '',
            cell: (row) => formatDate(row.next_schedule),
        },
        {
            id: 'status',
            header: 'Status',
            sortLabel: 'status',
            sortValue: (row) => row.status,
            cell: (row) => (
                <MaintenanceStatusBadge status={row.status} label={row.status_label} />
            ),
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) =>
                isAdmin && row.status === 'ongoing' ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => {
                            setSuccess(null)
                            setCompleteRow(row)
                        }}
                        data-testid={`maintenance-complete-${row.id}`}
                    >
                        Selesaikan
                    </Button>
                ) : null,
        },
    ]

    return (
        <div className="space-y-6">
            <PageHeader
                title="Pemeliharaan Aset"
                description="Catatan perawatan aset, biayanya, dan jadwal pemeliharaan berikutnya."
                actions={
                    isAdmin ? (
                        <Button asChild size="sm">
                            <Link to="/maintenances/new" data-testid="maintenance-create">
                                <HugeiconsIcon icon={PlusSignIcon} strokeWidth={1.8} />
                                Catat pemeliharaan
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            {success ? <SuccessAlert testId="maintenance-success">{success}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={list.data}
                rowKey={(row) => row.id}
                rowTestId={(row) => `maintenance-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    label: 'Cari pemeliharaan',
                    placeholder: 'Cari aset atau vendor',
                }}
                toolbar={
                    <div className="flex flex-wrap items-center gap-2">
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger
                                aria-label="Filter status pemeliharaan"
                                className="h-9 w-[180px] text-[13px]"
                            >
                                <SelectValue placeholder="Semua status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Semua status</SelectItem>
                                {STATUS_OPTIONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasFilters ? (
                            <Button type="button" variant="outline" size="xs" onClick={resetFilters}>
                                Hapus filter
                            </Button>
                        ) : null}
                    </div>
                }
                emptyState={
                    <EmptyState
                        title={hasFilters ? 'Tidak ada pemeliharaan' : 'Belum ada pemeliharaan'}
                        description={
                            hasFilters
                                ? 'Coba ubah kata kunci atau status.'
                                : 'Catat pemeliharaan aset dari tombol di kanan atas.'
                        }
                    />
                }
            />

            <MaintenanceCompleteDialog
                row={completeRow}
                onOpenChange={(open) => {
                    if (!open) setCompleteRow(null)
                }}
                onSubmit={async (payload: MaintenanceCompletePayload) => {
                    if (!completeRow) return
                    await api.post(`/maintenances/${completeRow.id}/complete`, payload)
                    setSuccess('Pemeliharaan aset berhasil diselesaikan.')
                    list.reload()
                }}
            />
        </div>
    )
}
