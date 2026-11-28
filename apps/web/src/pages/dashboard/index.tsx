import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { AssetConditionBadge, AssetStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatNumber, MOVEMENT_TYPE_LABELS } from '@/lib/format'
import { formatDateTime } from '@/lib/date'
import { useDashboard } from '@/pages/dashboard/use-dashboard'
import { MetricCard } from '@/pages/dashboard/metric-card'
import type { Asset } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'available', label: 'Tersedia' },
    { value: 'in_use', label: 'Dipakai' },
    { value: 'maintenance', label: 'Perbaikan' },
    { value: 'on_loan', label: 'Sedang dipinjam' },
    { value: 'disposed', label: 'Dihapus/Afkir' },
]

function DashboardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={`metric-${index}`} className="h-[108px] rounded-lg" />
                ))}
            </div>
            <Skeleton className="h-[360px] rounded-lg" />
            <Skeleton className="h-[220px] rounded-lg" />
        </div>
    )
}

export default function DashboardPage() {
    const { data, isLoading, error, reload } = useDashboard()
    const [search, setSearch] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [status, setStatus] = useState('')
    const [locationId, setLocationId] = useState('')

    const assets = data?.assets ?? []
    const categories = data?.categories ?? []
    const locations = data?.locations ?? []

    const filteredAssets = useMemo(() => {
        const needle = search.trim().toLowerCase()

        return assets.filter((asset) => {
            if (categoryId && String(asset.category_id) !== categoryId) return false
            if (status && asset.status !== status) return false
            if (locationId && String(asset.location_id) !== locationId) return false
            if (!needle) return true

            return [
                asset.asset_code,
                asset.name,
                asset.category_name,
                asset.location_name,
                asset.assigned_to,
            ].some((value) => (value ?? '').toLowerCase().includes(needle))
        })
    }, [assets, categoryId, locationId, search, status])

    const hasFilter = search !== '' || categoryId !== '' || status !== '' || locationId !== ''

    const resetFilters = () => {
        setSearch('')
        setCategoryId('')
        setStatus('')
        setLocationId('')
    }

    const columns: DataTableColumn<Asset>[] = [
        {
            id: 'asset',
            header: 'Kode & nama aset',
            sortLabel: 'kode aset',
            sortValue: (asset) => asset.asset_code,
            cell: (asset) => (
                <div className="min-w-0">
                    <Link
                        to={`/assets/${asset.id}`}
                        className="block truncate text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                        {asset.name}
                    </Link>
                    <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {asset.asset_code}
                    </span>
                </div>
            ),
        },
        {
            id: 'category',
            header: 'Kategori',
            sortValue: (asset) => asset.category_name ?? '',
            cell: (asset) => asset.category_name ?? '—',
        },
        {
            id: 'location',
            header: 'Lokasi',
            sortValue: (asset) => asset.location_name ?? '',
            cell: (asset) => asset.location_name ?? '—',
        },
        {
            id: 'condition',
            header: 'Kondisi',
            cell: (asset) => (
                <AssetConditionBadge condition={asset.condition_level} label={asset.condition_label} />
            ),
        },
        {
            id: 'status',
            header: 'Status & pemegang',
            sortValue: (asset) => asset.status,
            cell: (asset) => (
                <div className="space-y-1">
                    <AssetStatusBadge status={asset.status} label={asset.status_label} />
                    <span className="block max-w-[180px] truncate text-[12px] leading-4 text-muted-foreground">
                        {asset.assigned_to ?? 'Belum ada pemegang'}
                    </span>
                </div>
            ),
        },
        {
            id: 'value',
            header: 'Nilai',
            align: 'right',
            sortLabel: 'nilai aset',
            sortValue: (asset) => asset.purchase_cost,
            cell: (asset) => (
                <span className="tabular-nums">
                    {asset.purchase_cost_formatted || formatCurrency(asset.purchase_cost)}
                </span>
            ),
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (asset) => (
                <Link
                    to={`/assets/${asset.id}`}
                    className="rounded-sm text-[13px] font-medium text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                    Detail
                </Link>
            ),
        },
    ]

    const stats = data?.stats
    const inUsePercent = stats && stats.total_assets > 0
        ? Math.round((stats.count_in_use / stats.total_assets) * 100)
        : 0

    const filterToolbar = (
        <div className="flex flex-wrap items-center gap-2">
            <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger aria-label="Filter kategori" className="h-9 w-[150px] text-[13px]">
                    <SelectValue placeholder="Semua kategori" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua kategori</SelectItem>
                    {categories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                            {category.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select value={status} onValueChange={setStatus}>
                <SelectTrigger aria-label="Filter status" className="h-9 w-[140px] text-[13px]">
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

            <Select value={locationId} onValueChange={setLocationId}>
                <SelectTrigger aria-label="Filter lokasi" className="h-9 w-[150px] text-[13px]">
                    <SelectValue placeholder="Semua lokasi" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua lokasi</SelectItem>
                    {locations.map((location) => (
                        <SelectItem key={location.id} value={String(location.id)}>
                            {location.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {hasFilter ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                    <HugeiconsIcon icon={RefreshIcon} aria-hidden />
                    Reset
                </Button>
            ) : null}
        </div>
    )

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dasbor"
                description="Ringkasan inventaris kantor dan pergerakan aset terbaru."
                actions={
                    <Button asChild>
                        <Link to="/assets/new" data-testid="dashboard-create-asset">
                            <HugeiconsIcon icon={PlusSignIcon} aria-hidden />
                            Tambah Aset
                        </Link>
                    </Button>
                }
            />

            {isLoading && !data ? (
                <DashboardSkeleton />
            ) : error ? (
                <Card>
                    <ErrorState description={error} onRetry={reload} />
                </Card>
            ) : data ? (
                <div className="space-y-6">
                    <section aria-label="Ringkasan inventaris" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <MetricCard
                            label="Total aset"
                            value={formatNumber(stats?.total_assets)}
                            description="Seluruh aset yang terdata di sistem."
                            testId="metric-total-assets"
                        />
                        <MetricCard
                            label="Valuasi aset"
                            value={formatCurrency(stats?.total_valuation)}
                            description="Total nilai perolehan aset."
                            testId="metric-total-valuation"
                        />
                        <MetricCard
                            label="Aset dipakai"
                            value={formatNumber(stats?.count_in_use)}
                            description={`${inUsePercent}% dari total aset sedang dipegang pengguna.`}
                            testId="metric-in-use"
                        />
                        <MetricCard
                            label="Tersedia di gudang"
                            value={formatNumber(stats?.count_available)}
                            description="Siap didistribusikan ke unit kerja."
                            testId="metric-available"
                        />
                    </section>

                    <section aria-label="Daftar inventaris" className="space-y-3">
                        <div className="space-y-1">
                            <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                                Daftar inventaris
                            </h2>
                            <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                                Cari aset, lalu saring berdasarkan kategori, status, atau lokasi.
                            </p>
                        </div>

                        <DataTable
                            columns={columns}
                            data={filteredAssets}
                            rowKey={(asset) => asset.id}
                            rowTestId={(asset) => `asset-row-${asset.id}`}
                            isLoading={isLoading}
                            search={{
                                value: search,
                                onChange: setSearch,
                                placeholder: 'Cari aset, kode, atau pemegang...',
                                label: 'Cari aset',
                            }}
                            toolbar={filterToolbar}
                            initialSort={{ columnId: 'asset', direction: 'asc' }}
                            emptyState={
                                hasFilter ? (
                                    <EmptyState
                                        title="Tidak ada hasil"
                                        description="Coba ubah kata kunci atau hapus filter yang aktif."
                                        action={
                                            <Button variant="outline" size="sm" onClick={resetFilters}>
                                                Hapus filter
                                            </Button>
                                        }
                                    />
                                ) : (
                                    <EmptyState
                                        title="Belum ada aset"
                                        description="Tambahkan aset pertama untuk mulai mencatat inventaris kantor."
                                        action={
                                            <Button size="sm" asChild>
                                                <Link to="/assets/new">Tambah aset</Link>
                                            </Button>
                                        }
                                    />
                                )
                            }
                        />
                    </section>

                    <section aria-label="Aktivitas mutasi terbaru">
                        <Card className="gap-0 overflow-clip [--card-spacing:0px]">
                            <div className="border-b border-border px-6 py-4">
                                <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                                    Aktivitas mutasi terbaru
                                </h2>
                                <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                                    Lima pergerakan aset terakhir, termasuk serah terima dan servis.
                                </p>
                            </div>

                            {data.movements.length === 0 ? (
                                <EmptyState
                                    title="Belum ada mutasi"
                                    description="Aktivitas serah terima, pengembalian, dan mutasi akan muncul di sini."
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead scope="col">Waktu</TableHead>
                                            <TableHead scope="col">Aset</TableHead>
                                            <TableHead scope="col">Jenis aksi</TableHead>
                                            <TableHead scope="col">Dari &amp; ke lokasi</TableHead>
                                            <TableHead scope="col">Petugas / penerima</TableHead>
                                            <TableHead scope="col">Catatan</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {data.movements.map((movement) => (
                                            <TableRow key={movement.id}>
                                                <TableCell className="text-[12px] text-muted-foreground tabular-nums">
                                                    {formatDateTime(movement.created_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="max-w-[220px]">
                                                        <span className="block truncate text-sm font-medium">
                                                            {movement.asset_name}
                                                        </span>
                                                        <span className="block text-[12px] text-muted-foreground tabular-nums">
                                                            {movement.asset_code}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {MOVEMENT_TYPE_LABELS[movement.movement_type] ??
                                                        movement.movement_type}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {movement.from_location_name ?? '—'} →{' '}
                                                    {movement.to_location_name ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="block truncate">
                                                        {movement.actor_name ?? '—'}
                                                    </span>
                                                    {movement.recipient_name ? (
                                                        <span className="block text-[12px] text-muted-foreground">
                                                            Penerima: {movement.recipient_name}
                                                        </span>
                                                    ) : null}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="block max-w-[220px] truncate text-muted-foreground">
                                                        {movement.notes ?? '—'}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </Card>
                    </section>
                </div>
            ) : null}
        </div>
    )
}
