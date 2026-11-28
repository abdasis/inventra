import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PurchaseStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/lib/auth'
import { formatDate } from '@/lib/date'
import { formatCurrency, formatNumber } from '@/lib/format'
import { usePurchases } from '@/pages/purchases/use-purchases'
import type { Purchase } from '@/types/domain'

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draf' },
    { value: 'partial', label: 'Diterima sebagian' },
    { value: 'received', label: 'Diterima' },
    { value: 'cancelled', label: 'Dibatalkan' },
]

export default function PurchasesPage() {
    const { data, isLoading, error, reload, search, setSearch, status, setStatus } =
        usePurchases()
    const { isAdmin } = useAuth()
    const hasFilter = search !== '' || status !== ''

    const resetFilters = () => {
        setSearch('')
        setStatus('')
    }

    const columns: DataTableColumn<Purchase>[] = [
        {
            id: 'number',
            header: 'Nomor & tanggal',
            cell: (purchase) => (
                <div className="min-w-0">
                    <Link
                        to={`/purchases/${purchase.id}`}
                        className="block truncate text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                        {purchase.purchase_number}
                    </Link>
                    <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {formatDate(purchase.purchase_date)}
                    </span>
                </div>
            ),
        },
        {
            id: 'supplier',
            header: 'Supplier',
            cell: (purchase) => (
                <div className="min-w-0">
                    <span className="block truncate text-sm">
                        {purchase.supplier_name ?? 'Tanpa supplier'}
                    </span>
                    <span className="block text-[12px] leading-4 text-muted-foreground">
                        {formatNumber(purchase.item_count)} jenis barang
                    </span>
                </div>
            ),
        },
        {
            id: 'quantity',
            header: 'Jumlah barang',
            cell: (purchase) => (
                <div className="min-w-0">
                    <span className="block text-[12px] leading-4 font-medium">
                        {formatNumber(purchase.quantity_ordered)} dipesan
                    </span>
                    <span className="block text-[12px] leading-4 text-muted-foreground">
                        {formatNumber(purchase.quantity_received)} diterima
                    </span>
                    {purchase.reference ? (
                        <span className="block max-w-[200px] truncate text-[12px] leading-4 text-muted-foreground">
                            Ref: {purchase.reference}
                        </span>
                    ) : null}
                </div>
            ),
        },
        {
            id: 'total',
            header: 'Total',
            align: 'right',
            cell: (purchase) => (
                <span className="font-medium tabular-nums">
                    {purchase.total_amount_formatted || formatCurrency(purchase.total_amount)}
                </span>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            cell: (purchase) => (
                <PurchaseStatusBadge status={purchase.status} label={purchase.status_label} />
            ),
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (purchase) => (
                <Link
                    to={`/purchases/${purchase.id}`}
                    className="rounded-sm text-[13px] font-medium text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                    Detail
                </Link>
            ),
        },
    ]

    const toolbar = (
        <div className="flex flex-wrap items-center gap-2">
            <Select value={status} onValueChange={setStatus}>
                <SelectTrigger aria-label="Filter status pengadaan" className="h-9 w-[170px] text-[13px]">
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
                title="Pengadaan & Penerimaan"
                description="Pantau pesanan pembelian, penerimaan barang, dan status dokumennya."
                actions={
                    isAdmin ? (
                        <Button asChild>
                            <Link to="/purchases/new" data-testid="purchases-create">
                                <HugeiconsIcon icon={PlusSignIcon} aria-hidden />
                                Tambah pembelian
                            </Link>
                        </Button>
                    ) : null
                }
            />

            <DataTable
                columns={columns}
                data={data}
                rowKey={(purchase) => purchase.id}
                rowTestId={(purchase) => `purchase-row-${purchase.id}`}
                isLoading={isLoading}
                error={error}
                onRetry={reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari nomor, referensi, atau supplier...',
                    label: 'Cari pembelian',
                }}
                toolbar={toolbar}
                emptyState={
                    hasFilter ? (
                        <EmptyState
                            title="Tidak ada hasil"
                            description="Coba ubah kata kunci atau hapus filter status."
                            action={
                                <Button variant="outline" size="sm" onClick={resetFilters}>
                                    Hapus filter
                                </Button>
                            }
                        />
                    ) : (
                        <EmptyState
                            title="Belum ada pembelian"
                            description="Pembelian yang dicatat akan muncul di sini beserta status penerimaannya."
                            action={
                                isAdmin ? (
                                    <Button size="sm" asChild>
                                        <Link to="/purchases/new">Tambah pembelian</Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                    )
                }
            />
        </div>
    )
}
