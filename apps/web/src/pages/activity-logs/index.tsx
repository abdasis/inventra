import { HugeiconsIcon } from '@hugeicons/react'
import { RefreshIcon } from '@hugeicons/core-free-icons'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useActivityLogs } from '@/pages/activity-logs/use-activity-logs'
import type { ActivityLog } from '@/types/domain'

export default function ActivityLogsPage() {
    const {
        search,
        setSearch,
        action,
        setAction,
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
    } = useActivityLogs()

    const columns: DataTableColumn<ActivityLog>[] = [
        {
            id: 'created-at',
            header: 'Waktu',
            sortLabel: 'waktu',
            sortValue: (log) => log.created_at,
            cell: (log) => (
                <span className="text-[13px] text-muted-foreground tabular-nums">
                    {log.created_at_formatted || log.created_at}
                </span>
            ),
        },
        {
            id: 'actor',
            header: 'Pelaku',
            sortValue: (log) => log.user_name ?? '',
            cell: (log) => (
                <span className={log.user_name ? 'text-sm font-medium' : 'text-sm text-muted-foreground'}>
                    {log.user_name || 'Sistem'}
                </span>
            ),
        },
        {
            id: 'action',
            header: 'Aksi',
            sortValue: (log) => log.action,
            cell: (log) => (
                <Badge variant="neutral" data-testid={`activity-action-${log.action}`}>
                    {log.action_label || log.action}
                </Badge>
            ),
        },
        {
            id: 'subject',
            header: 'Subjek',
            sortValue: (log) => log.subject_type ?? '',
            cell: (log) =>
                log.subject_type ? (
                    <span className="inline-flex items-center gap-1.5">
                        <Badge variant="outline">{log.subject_type}</Badge>
                        {log.subject_id !== null ? (
                            <span className="text-[12px] text-muted-foreground tabular-nums">
                                #{log.subject_id}
                            </span>
                        ) : null}
                    </span>
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
        },
        {
            id: 'description',
            header: 'Deskripsi',
            cell: (log) => (
                <span className="block max-w-[420px] whitespace-normal text-sm text-pretty">
                    {log.description || '—'}
                </span>
            ),
        },
        {
            id: 'ip',
            header: 'IP',
            sortValue: (log) => log.ip_address ?? '',
            cell: (log) => (
                <span className="text-[12px] text-muted-foreground tabular-nums">
                    {log.ip_address || '—'}
                </span>
            ),
        },
    ]

    const toolbar = (
        <div className="flex flex-wrap items-end gap-2">
            <Select value={action} onValueChange={setAction}>
                <SelectTrigger
                    aria-label="Filter jenis aksi"
                    className="h-9 w-[190px] text-[13px]"
                    data-testid="activity-action-filter"
                >
                    <SelectValue placeholder="Semua jenis aksi" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua jenis aksi</SelectItem>
                    {actions.map((entry) => (
                        <SelectItem key={entry} value={entry}>
                            {entry}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Input
                type="date"
                aria-label="Dari tanggal"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                className="h-9 w-[150px]"
                data-testid="activity-date-from"
            />
            <Input
                type="date"
                aria-label="Sampai tanggal"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className="h-9 w-[150px]"
                data-testid="activity-date-to"
            />

            {hasFilters ? (
                <Button variant="outline" size="sm" onClick={reset} data-testid="activity-reset">
                    <HugeiconsIcon icon={RefreshIcon} aria-hidden />
                    Reset
                </Button>
            ) : null}
        </div>
    )

    return (
        <div className="space-y-6">
            <PageHeader
                title="Audit Trail"
                description="Jejak perubahan data inventaris beserta pelaku, waktu, dan alamat IP."
            />

            <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                Hanya 200 aktivitas terbaru dimuat sekaligus. Persempit rentang tanggal bila catatan
                yang dicari belum tampak.
            </p>

            <DataTable
                columns={columns}
                data={logs}
                rowKey={(log) => log.id}
                rowTestId={(log) => `activity-row-${log.id}`}
                isLoading={isLoading}
                error={error}
                onRetry={reload}
                pageSize={25}
                initialSort={{ columnId: 'created-at', direction: 'desc' }}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari deskripsi atau pelaku...',
                    label: 'Cari aktivitas',
                }}
                toolbar={toolbar}
                emptyState={
                    hasFilters ? (
                        <EmptyState
                            title="Tidak ada hasil"
                            description="Coba ubah kata kunci, jenis aksi, atau rentang tanggal."
                            action={
                                <Button variant="outline" size="sm" onClick={reset}>
                                    Hapus filter
                                </Button>
                            }
                        />
                    ) : (
                        <EmptyState
                            title="Belum ada aktivitas"
                            description="Jejak perubahan data dan aktivitas pengguna akan muncul di sini."
                        />
                    )
                }
            />
        </div>
    )
}
