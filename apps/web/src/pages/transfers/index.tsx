import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { TransferStatusBadge } from '@/components/status-badge'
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
import { useAuth } from '@/lib/auth'
import { SuccessAlert } from '@/pages/shared/form-alert'
import { ActionDialog } from '@/pages/operations/action-dialog'
import { useOperationList } from '@/pages/operations/use-operation-list'
import { assetOptions, useOperationOptions } from '@/pages/operations/use-operation-options'
import {
    TransferCreateDialog,
    type TransferCreatePayload,
} from '@/pages/transfers/create-dialog'
import type { Transfer } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Menunggu' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
]

export default function TransfersPage() {
    const { isAdmin } = useAuth()
    const options = useOperationOptions()
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [createOpen, setCreateOpen] = useState(false)
    const [completeRow, setCompleteRow] = useState<Transfer | null>(null)
    const [cancelRow, setCancelRow] = useState<Transfer | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const list = useOperationList<Transfer>('/transfers', {
        search: search.trim(),
        status: status || null,
    })

    const movableAssets = useMemo(
        () => assetOptions(options.assets, 'not-disposed'),
        [options.assets]
    )
    const hasFilters = search !== '' || status !== ''

    const resetFilters = () => {
        setSearch('')
        setStatus('')
    }

    const handleCreate = async (payload: TransferCreatePayload) => {
        await api.post('/transfers', payload)
        setSuccess('Mutasi aset berhasil dicatat.')
        list.reload()
    }

    const columns: DataTableColumn<Transfer>[] = [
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
            id: 'from',
            header: 'Dari',
            sortLabel: 'lokasi asal',
            sortValue: (row) => row.from_location_name ?? '',
            cell: (row) => row.from_location_name ?? '—',
        },
        {
            id: 'to',
            header: 'Ke',
            sortLabel: 'lokasi tujuan',
            sortValue: (row) => row.to_location_name ?? '',
            cell: (row) => row.to_location_name ?? '—',
        },
        {
            id: 'date',
            header: 'Tanggal',
            sortLabel: 'tanggal mutasi',
            sortValue: (row) => row.transfer_date,
            cell: (row) => formatDate(row.transfer_date),
        },
        {
            id: 'reason',
            header: 'Alasan',
            cell: (row) => (
                <span className="block max-w-[220px] truncate" title={row.reason ?? undefined}>
                    {row.reason || '—'}
                </span>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            sortLabel: 'status',
            sortValue: (row) => row.status,
            cell: (row) => <TransferStatusBadge status={row.status} label={row.status_label} />,
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) =>
                isAdmin && row.status === 'pending' ? (
                    <div className="flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => {
                                setSuccess(null)
                                setCompleteRow(row)
                            }}
                            data-testid={`transfer-complete-${row.id}`}
                        >
                            Selesaikan
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => {
                                setSuccess(null)
                                setCancelRow(row)
                            }}
                            data-testid={`transfer-cancel-${row.id}`}
                        >
                            Batalkan
                        </Button>
                    </div>
                ) : null,
        },
    ]

    return (
        <div className="space-y-6">
            <PageHeader
                title="Mutasi Aset"
                description="Rencana perpindahan lokasi aset. Lokasi aktif berubah saat mutasi diselesaikan."
                actions={
                    isAdmin ? (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                                setSuccess(null)
                                setCreateOpen(true)
                            }}
                            data-testid="transfer-create"
                        >
                            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={1.8} />
                            Catat mutasi
                        </Button>
                    ) : undefined
                }
            />

            {success ? <SuccessAlert testId="transfer-success">{success}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={list.data}
                rowKey={(row) => row.id}
                rowTestId={(row) => `transfer-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari aset atau lokasi',
                }}
                toolbar={
                    <div className="flex flex-wrap items-center gap-2">
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger
                                aria-label="Filter status mutasi"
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

                        {hasFilters ? (
                            <Button type="button" variant="outline" size="xs" onClick={resetFilters}>
                                Hapus filter
                            </Button>
                        ) : null}
                    </div>
                }
                emptyState={
                    <EmptyState
                        title={hasFilters ? 'Tidak ada mutasi' : 'Belum ada mutasi'}
                        description={
                            hasFilters
                                ? 'Coba ubah kata kunci atau status.'
                                : 'Catat rencana perpindahan aset dari tombol di kanan atas.'
                        }
                    />
                }
            />

            {isAdmin ? (
                <TransferCreateDialog
                    open={createOpen}
                    onOpenChange={setCreateOpen}
                    assetOptions={movableAssets}
                    locations={options.locations}
                    optionsLoading={options.isLoading}
                    onSubmit={handleCreate}
                />
            ) : null}

            <ActionDialog
                open={completeRow !== null}
                onOpenChange={(open) => {
                    if (!open) setCompleteRow(null)
                }}
                title="Selesaikan mutasi?"
                description={
                    completeRow
                        ? `${completeRow.asset_code} — ${completeRow.asset_name} akan dipindahkan dari ${completeRow.from_location_name ?? 'lokasi asal'} ke ${completeRow.to_location_name ?? 'lokasi tujuan'}.`
                        : 'Lokasi aktif aset akan diperbarui.'
                }
                confirmLabel="Selesaikan mutasi"
                testId="transfer-complete-dialog"
                onSubmit={async () => {
                    if (!completeRow) return
                    await api.post(`/transfers/${completeRow.id}/complete`, {})
                    setSuccess('Mutasi aset berhasil diselesaikan.')
                    list.reload()
                }}
            />

            <ActionDialog
                open={cancelRow !== null}
                onOpenChange={(open) => {
                    if (!open) setCancelRow(null)
                }}
                title="Batalkan mutasi?"
                description={
                    cancelRow
                        ? `${cancelRow.asset_code} — ${cancelRow.asset_name} tidak jadi dipindahkan.`
                        : 'Rencana mutasi akan ditutup tanpa memindahkan aset.'
                }
                confirmLabel="Batalkan mutasi"
                testId="transfer-cancel-dialog"
                requireReason
                reasonLabel="Alasan pembatalan"
                onSubmit={async (reason) => {
                    if (!cancelRow) return
                    await api.post(`/transfers/${cancelRow.id}/cancel`, { reason })
                    setSuccess('Mutasi aset berhasil dibatalkan.')
                    list.reload()
                }}
            />
        </div>
    )
}
