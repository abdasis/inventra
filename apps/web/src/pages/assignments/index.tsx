import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { AssetConditionBadge, CustodyStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/date'
import { useAuth } from '@/lib/auth'
import { SuccessAlert } from '@/pages/shared/form-alert'
import {
    AssignmentCreateDialog,
    type AssignmentCreatePayload,
} from '@/pages/assignments/create-dialog'
import { ReturnDialog, type ReturnPayload } from '@/pages/operations/return-dialog'
import { useOperationList } from '@/pages/operations/use-operation-list'
import { assetOptions, useOperationOptions } from '@/pages/operations/use-operation-options'
import type { Assignment } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'active', label: 'Aktif' },
    { value: 'returned', label: 'Dikembalikan' },
]

export default function AssignmentsPage() {
    const { isAdmin } = useAuth()
    const options = useOperationOptions()
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [createOpen, setCreateOpen] = useState(false)
    const [returnRow, setReturnRow] = useState<Assignment | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const list = useOperationList<Assignment>('/assignments', {
        search: search.trim(),
        status: status || null,
    })

    const availableAssets = useMemo(() => assetOptions(options.assets, 'available'), [options.assets])
    const hasFilters = search !== '' || status !== ''

    const resetFilters = () => {
        setSearch('')
        setStatus('')
    }

    const handleCreate = async (payload: AssignmentCreatePayload) => {
        await api.post('/assignments', payload)
        setSuccess('Penempatan aset berhasil dicatat.')
        list.reload()
    }

    const handleReturn = async (payload: ReturnPayload) => {
        if (!returnRow) return
        await api.post(`/assignments/${returnRow.id}/return`, payload)
        setSuccess('Pengembalian aset berhasil dicatat.')
        list.reload()
    }

    const columns: DataTableColumn<Assignment>[] = [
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
            header: 'Pemegang',
            sortLabel: 'nama pemegang',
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
            id: 'dates',
            header: 'Serah terima',
            sortLabel: 'tanggal serah terima',
            sortValue: (row) => row.assigned_at,
            cell: (row) => (
                <div className="space-y-0.5">
                    <span className="block text-[13px] leading-[18px]">{formatDateTime(row.assigned_at)}</span>
                    <span className="block text-[12px] leading-4 text-muted-foreground">
                        {row.returned_at ? `Kembali ${formatDateTime(row.returned_at)}` : 'Belum kembali'}
                    </span>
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
                isAdmin && row.status === 'active' ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => {
                            setSuccess(null)
                            setReturnRow(row)
                        }}
                        data-testid={`assignment-return-${row.id}`}
                    >
                        Kembalikan
                    </Button>
                ) : null,
        },
    ]

    return (
        <div className="space-y-6">
            <PageHeader
                title="Penempatan Aset"
                description="Aset yang diserahkan ke karyawan beserta lokasi dan kondisi saat diserahkan."
                actions={
                    isAdmin ? (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                                setSuccess(null)
                                setCreateOpen(true)
                            }}
                            data-testid="assignment-create"
                        >
                            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={1.8} />
                            Catat penempatan
                        </Button>
                    ) : undefined
                }
            />

            {success ? <SuccessAlert testId="assignment-success">{success}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={list.data}
                rowKey={(row) => row.id}
                rowTestId={(row) => `assignment-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari aset atau pemegang',
                }}
                toolbar={
                    <div className="flex flex-wrap items-center gap-2">
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger
                                aria-label="Filter status penempatan"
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
                        title={hasFilters ? 'Tidak ada penempatan' : 'Belum ada penempatan'}
                        description={
                            hasFilters
                                ? 'Coba ubah kata kunci atau status.'
                                : 'Catat penempatan aset ke karyawan dari tombol di kanan atas.'
                        }
                    />
                }
            />

            {isAdmin ? (
                <AssignmentCreateDialog
                    open={createOpen}
                    onOpenChange={setCreateOpen}
                    assetOptions={availableAssets}
                    locations={options.locations}
                    employees={options.employees}
                    optionsLoading={options.isLoading}
                    onSubmit={handleCreate}
                />
            ) : null}

            <ReturnDialog
                open={returnRow !== null}
                onOpenChange={(open) => {
                    if (!open) setReturnRow(null)
                }}
                idPrefix="assignment"
                title="Kembalikan aset"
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
