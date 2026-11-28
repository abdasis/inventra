import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { formatDateTime } from '@/lib/date'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MovementDialog } from '@/pages/stock/movement-dialog'
import { useStock } from '@/pages/stock/use-stock'
import { FormAlert, SuccessAlert } from '@/pages/shared/form-alert'
import type { StockBalance, StockMovement } from '@/types/domain'

const MOVEMENT_BADGES: Record<string, 'success' | 'destructive' | 'warning'> = {
    in: 'success',
    out: 'destructive',
    adjustment: 'warning',
}

export default function StockPage() {
    const stock = useStock()
    const [flash, setFlash] = useState<string | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [presetItemId, setPresetItemId] = useState<number | null>(null)

    const openMovement = (itemId: number | null) => {
        setPresetItemId(itemId)
        setDialogOpen(true)
    }

    const showHistory = (itemId: number) => {
        stock.setItemFilter(String(itemId))
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        document.getElementById('stock-movement-section')?.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        })
    }

    const hasBalanceFilter = stock.search !== '' || stock.lowOnly || stock.category !== ''

    const balanceColumns: DataTableColumn<StockBalance>[] = [
        {
            id: 'item',
            header: 'Kode & nama',
            cell: (balance) => (
                <div className="min-w-0">
                    <span className="block truncate text-sm font-medium">{balance.item_name}</span>
                    <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {balance.item_code}
                    </span>
                </div>
            ),
        },
        {
            id: 'category',
            header: 'Kategori',
            cell: (balance) => (
                <span className="text-muted-foreground">{balance.category_name ?? '—'}</span>
            ),
        },
        {
            id: 'unit',
            header: 'Satuan',
            cell: (balance) => (
                <span className="text-muted-foreground">{balance.unit_name ?? '—'}</span>
            ),
        },
        {
            id: 'quantity',
            header: 'Saldo',
            align: 'right',
            cell: (balance) => (
                <span className="inline-flex items-center gap-2">
                    <span
                        className={cn(
                            'font-medium tabular-nums',
                            balance.is_low && 'text-destructive'
                        )}
                    >
                        {formatNumber(balance.quantity)}
                    </span>
                    {balance.is_low ? <Badge variant="warning">Stok rendah</Badge> : null}
                </span>
            ),
        },
        {
            id: 'minimum',
            header: 'Stok minimum',
            align: 'right',
            cell: (balance) => (
                <span className="text-muted-foreground tabular-nums">
                    {formatNumber(balance.minimum_stock)}
                </span>
            ),
        },
        {
            id: 'updated',
            header: 'Diperbarui',
            cell: (balance) => (
                <span className="text-[12px] leading-4 text-muted-foreground">
                    {formatDateTime(balance.updated_at)}
                </span>
            ),
        },
        {
            id: 'actions',
            header: 'Aksi',
            align: 'right',
            cell: (balance) => (
                <div className="flex justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => openMovement(balance.item_id)}
                        aria-label={`Catat pergerakan ${balance.item_name}`}
                        data-testid={`stock-movement-${balance.item_id}`}
                    >
                        Catat
                    </Button>
                    <Button
                        variant="outline"
                        size="xs"
                        onClick={() => showHistory(balance.item_id)}
                        aria-label={`Riwayat pergerakan ${balance.item_name}`}
                        data-testid={`stock-history-${balance.item_id}`}
                    >
                        Riwayat
                    </Button>
                </div>
            ),
        },
    ]

    const movementColumns: DataTableColumn<StockMovement>[] = [
        {
            id: 'created_at',
            header: 'Waktu',
            cell: (movement) => (
                <span className="whitespace-nowrap text-[12px] leading-4 text-muted-foreground">
                    {formatDateTime(movement.created_at)}
                </span>
            ),
        },
        {
            id: 'item',
            header: 'Barang',
            cell: (movement) => (
                <div className="min-w-0">
                    <span className="block truncate text-sm font-medium">{movement.item_name}</span>
                    <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {movement.item_code}
                    </span>
                </div>
            ),
        },
        {
            id: 'type',
            header: 'Jenis',
            cell: (movement) => (
                <Badge variant={MOVEMENT_BADGES[movement.movement_type] ?? 'neutral'}>
                    {movement.movement_type_label}
                </Badge>
            ),
        },
        {
            id: 'quantity',
            header: 'Jumlah',
            align: 'right',
            cell: (movement) => (
                <span className="tabular-nums">{formatNumber(movement.quantity)}</span>
            ),
        },
        {
            id: 'balance',
            header: 'Saldo',
            align: 'right',
            cell: (movement) => (
                <span className="text-muted-foreground tabular-nums">
                    {formatNumber(movement.balance_after)}
                </span>
            ),
        },
        {
            id: 'recipient',
            header: 'Penerima',
            cell: (movement) =>
                movement.employee_name ? (
                    <div className="min-w-0">
                        <span className="block truncate">{movement.employee_name}</span>
                        {movement.department ? (
                            <span className="block text-[12px] leading-4 text-muted-foreground">
                                {movement.department}
                            </span>
                        ) : null}
                    </div>
                ) : movement.department ? (
                    <span className="text-muted-foreground">{movement.department}</span>
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
        },
        {
            id: 'notes',
            header: 'Alasan / catatan',
            cell: (movement) =>
                movement.reason || movement.notes ? (
                    <div className="max-w-[240px] text-pretty">
                        {movement.reason ? (
                            <span className="block text-sm">{movement.reason}</span>
                        ) : null}
                        {movement.notes ? (
                            <span className="block text-[12px] leading-4 text-muted-foreground">
                                {movement.notes}
                            </span>
                        ) : null}
                    </div>
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
        },
        {
            id: 'actor',
            header: 'Dicatat oleh',
            cell: (movement) => (
                <span className="text-muted-foreground">{movement.actor_name ?? 'Sistem'}</span>
            ),
        },
    ]

    const balanceToolbar = (
        <div className="flex flex-wrap items-center gap-2">
            <Select value={stock.category} onValueChange={stock.setCategory}>
                <SelectTrigger
                    aria-label="Filter kategori saldo stok"
                    className="h-9 w-[160px] text-[13px]"
                >
                    <SelectValue placeholder="Semua kategori" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua kategori</SelectItem>
                    {stock.categoryOptions.map((name) => (
                        <SelectItem key={name} value={name}>
                            {name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <div className="flex h-9 items-center gap-2 rounded-lg border border-border px-3">
                <Checkbox
                    id="stock-low-only"
                    checked={stock.lowOnly}
                    onCheckedChange={(checked) => stock.setLowOnly(checked === true)}
                    data-testid="stock-low-only"
                />
                <Label htmlFor="stock-low-only" className="text-[13px] leading-[19.5px]">
                    Stok menipis
                </Label>
            </div>
        </div>
    )

    const movementToolbar = (
        <div className="flex flex-wrap items-center gap-2">
            <Select value={stock.movementType} onValueChange={stock.setMovementType}>
                <SelectTrigger
                    aria-label="Filter jenis pergerakan"
                    className="h-9 w-[160px] text-[13px]"
                >
                    <SelectValue placeholder="Semua jenis" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua jenis</SelectItem>
                    <SelectItem value="in">Stok masuk</SelectItem>
                    <SelectItem value="out">Stok keluar</SelectItem>
                    <SelectItem value="adjustment">Koreksi stok</SelectItem>
                </SelectContent>
            </Select>

            <Select value={stock.itemFilter} onValueChange={stock.setItemFilter}>
                <SelectTrigger
                    aria-label="Filter barang pergerakan"
                    className="h-9 w-[190px] text-[13px]"
                >
                    <SelectValue placeholder="Semua barang" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="">Semua barang</SelectItem>
                    {stock.consumableItems.map((item) => (
                        <SelectItem key={item.id} value={String(item.id)}>
                            {item.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {stock.itemFilter !== '' ? (
                <Button variant="outline" size="sm" onClick={stock.resetItemFilter}>
                    <HugeiconsIcon icon={RefreshIcon} aria-hidden />
                    Reset barang
                </Button>
            ) : null}
        </div>
    )

    return (
        <div className="space-y-6">
            <PageHeader
                title="Stok Habis Pakai"
                description="Pantau saldo barang habis pakai dan seluruh pergerakan stoknya."
                actions={
                    <Button onClick={() => openMovement(null)} data-testid="stock-movement-add">
                        <HugeiconsIcon icon={PlusSignIcon} aria-hidden />
                        Catat pergerakan
                    </Button>
                }
            />

            {flash ? <SuccessAlert testId="stock-flash">{flash}</SuccessAlert> : null}

            {stock.optionsError ? (
                <div className="space-y-2">
                    <FormAlert testId="stock-options-error">{stock.optionsError}</FormAlert>
                    <Button variant="outline" size="sm" onClick={stock.reloadOptions}>
                        Muat ulang pilihan
                    </Button>
                </div>
            ) : null}

            <section aria-label="Saldo stok" className="space-y-3">
                <div className="space-y-1">
                    <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                        Saldo stok
                    </h2>
                    <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                        Saldo terkini tiap barang habis pakai beserta batas stok minimumnya.
                    </p>
                </div>

                <DataTable
                    columns={balanceColumns}
                    data={stock.filteredBalances}
                    rowKey={(balance) => balance.item_id}
                    rowTestId={(balance) => `stock-row-${balance.item_id}`}
                    isLoading={stock.balancesLoading}
                    error={stock.balancesError}
                    onRetry={stock.reload}
                    search={{
                        value: stock.search,
                        onChange: stock.setSearch,
                        placeholder: 'Cari kode, nama, atau kategori...',
                        label: 'Cari saldo stok',
                    }}
                    toolbar={balanceToolbar}
                    emptyState={
                        hasBalanceFilter ? (
                            <EmptyState
                                title="Tidak ada hasil"
                                description="Coba ubah kata kunci atau hapus filter yang aktif."
                            />
                        ) : (
                            <EmptyState
                                title="Belum ada saldo stok"
                                description="Barang habis pakai akan muncul di sini setelah didaftarkan di master barang."
                            />
                        )
                    }
                />
            </section>

            <section
                id="stock-movement-section"
                aria-label="Riwayat pergerakan stok"
                className="scroll-mt-6 space-y-3"
            >
                <div className="space-y-1">
                    <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                        Riwayat pergerakan
                    </h2>
                    <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                        Catatan stok masuk, stok keluar, dan koreksi saldo yang bisa diaudit.
                    </p>
                </div>

                <DataTable
                    columns={movementColumns}
                    data={stock.movements}
                    rowKey={(movement) => movement.id}
                    rowTestId={(movement) => `stock-movement-row-${movement.id}`}
                    isLoading={stock.movementsLoading}
                    error={stock.movementsError}
                    onRetry={stock.reload}
                    search={false}
                    toolbar={movementToolbar}
                    pageSize={10}
                    emptyState={
                        <EmptyState
                            title="Belum ada pergerakan"
                            description="Penerimaan dan pengeluaran stok akan tercatat di sini."
                        />
                    }
                />
            </section>

            <MovementDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                items={stock.consumableItems}
                recipients={stock.recipients}
                balances={stock.balances}
                presetItemId={presetItemId}
                onSaved={(message) => {
                    setFlash(message)
                    stock.reload()
                }}
            />
        </div>
    )
}
