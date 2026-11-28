import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { AssetConditionBadge, CustodyStatusBadge } from '@/components/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/date'
import { SuccessAlert } from '@/pages/shared/form-alert'
import { LoanCreateDialog, type LoanCreatePayload } from '@/pages/loans/create-dialog'
import { ReturnDialog, type ReturnPayload } from '@/pages/operations/return-dialog'
import { useOperationList } from '@/pages/operations/use-operation-list'
import { assetOptions, useOperationOptions } from '@/pages/operations/use-operation-options'
import type { Loan } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'active', label: 'Aktif' },
    { value: 'returned', label: 'Dikembalikan' },
]

const OVERDUE_OPTIONS = [{ value: '1', label: 'Terlambat saja' }]

export default function LoansPage() {
    const options = useOperationOptions()
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [overdue, setOverdue] = useState('')
    const [createOpen, setCreateOpen] = useState(false)
    const [returnRow, setReturnRow] = useState<Loan | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const list = useOperationList<Loan>('/loans', {
        search: search.trim(),
        status: status || null,
        overdue: overdue || null,
    })

    const availableAssets = useMemo(() => assetOptions(options.assets, 'available'), [options.assets])
    const hasFilters = search !== '' || status !== '' || overdue !== ''

    const resetFilters = () => {
        setSearch('')
        setStatus('')
        setOverdue('')
    }

    const handleCreate = async (payload: LoanCreatePayload) => {
        await api.post('/loans', payload)
        setSuccess('Peminjaman aset berhasil dicatat.')
        list.reload()
    }

    const handleReturn = async (payload: ReturnPayload) => {
        if (!returnRow) return
        await api.post(`/loans/${returnRow.id}/return`, payload)
        setSuccess('Pengembalian aset berhasil dicatat.')
        list.reload()
    }

    const columns: DataTableColumn<Loan>[] = [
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
            id: 'holder',
            header: 'Peminjam',
            sortLabel: 'nama peminjam',
            sortValue: (row) => row.employee_name || row.received_by_name || '',
            cell: (row) => row.employee_name || row.received_by_name || '—',
        },
        {
            id: 'location',
            header: 'Lokasi',
            sortLabel: 'lokasi',
            sortValue: (row) => row.location_name ?? '',
            cell: (row) => row.location_name ?? '—',
        },
        {
            id: 'loaned',
            header: 'Dipinjam',
            sortLabel: 'tanggal pinjam',
            sortValue: (row) => row.loaned_at,
            cell: (row) => formatDateTime(row.loaned_at),
        },
        {
            id: 'due',
            header: 'Jatuh tempo',
            sortLabel: 'jatuh tempo',
            sortValue: (row) => row.due_at ?? '',
            cell: (row) => (
                <div className="flex flex-wrap items-center gap-1">
                    <span>{formatDate(row.due_at)}</span>
                    {row.is_overdue ? (
                        <Badge variant="destructive" data-testid={`loan-overdue-${row.id}`}>
                            Terlambat
                        </Badge>
                    ) : null}
                </div>
            ),
        },
        {
            id: 'condition',
            header: 'Kondisi',
            cell: (row) => (
                <div className="flex flex-wrap items-center gap-1">
                    <AssetConditionBadge
                        condition={row.condition_out}
                        label={row.condition_out_label}
                    />
                    {row.condition_in ? (
                        <AssetConditionBadge
                            condition={row.condition_in}
                            label={row.condition_in_label}
                        />
                    ) : null}
                </div>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            sortLabel: 'status',
            sortValue: (row) => row.status,
            cell: (row) => <CustodyStatusBadge status={row.status} label={row.status_label} />,
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) =>
                row.status === 'active' ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => {
                            setSuccess(null)
                            setReturnRow(row)
                        }}
                        data-testid={`loan-return-${row.id}`}
                    >
                        Kembalikan
                    </Button>
                ) : null,
        },
    ]

    return (
        <div className="space-y-6">
            <PageHeader
                title="Peminjaman Aset"
                description="Peminjaman sementara beserta jatuh tempo dan penandaan keterlambatan."
                actions={
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                            setSuccess(null)
                            setCreateOpen(true)
                        }}
                        data-testid="loan-create"
                    >
                        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={1.8} />
                        Catat peminjaman
                    </Button>
                }
            />

            {success ? <SuccessAlert testId="loan-success">{success}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={list.data}
                rowKey={(row) => row.id}
                rowTestId={(row) => `loan-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari aset atau peminjam',
                }}
                toolbar={
                    <div className="flex flex-wrap items-center gap-2">
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger
                                aria-label="Filter status peminjaman"
                                className="h-9 w-[150px] text-[13px]"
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

                        <Select value={overdue} onValueChange={setOverdue}>
                            <SelectTrigger
                                aria-label="Filter keterlambatan"
                                className="h-9 w-[150px] text-[13px]"
                            >
                                <SelectValue placeholder="Semua pinjaman" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Semua pinjaman</SelectItem>
                                {OVERDUE_OPTIONS.map((option) => (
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
                        title={hasFilters ? 'Tidak ada peminjaman' : 'Belum ada peminjaman'}
                        description={
                            hasFilters
                                ? 'Coba ubah kata kunci, status, atau filter keterlambatan.'
                                : 'Catat peminjaman aset dari tombol di kanan atas.'
                        }
                    />
                }
            />

            <LoanCreateDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                assetOptions={availableAssets}
                employees={options.employees}
                optionsLoading={options.isLoading}
                onSubmit={handleCreate}
            />

            <ReturnDialog
                open={returnRow !== null}
                onOpenChange={(open) => {
                    if (!open) setReturnRow(null)
                }}
                idPrefix="loan"
                title="Kembalikan aset pinjaman"
                description={
                    returnRow
                        ? `${returnRow.asset_code} — ${returnRow.asset_name}`
                        : 'Catat pengembalian aset ke lokasi penyimpanan.'
                }
                locations={options.locations}
                onSubmit={handleReturn}
            />
        </div>
    )
}
