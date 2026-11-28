import { useState } from 'react'
import { Link } from 'react-router-dom'

import type { DataTableColumn } from '@/components/datatable/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { formatNumber } from '@/lib/format'
import { DeleteDialog } from '@/pages/master/delete-dialog'
import { EntityList } from '@/pages/master/entity-list'
import { type DeleteTarget, type MasterItem } from '@/pages/master/master-types'
import { useMasterList } from '@/pages/master/use-master-list'

export default function ItemsPage() {
    const list = useMasterList<MasterItem>('/items')
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const columns: DataTableColumn<MasterItem>[] = [
        {
            id: 'name',
            header: 'Barang',
            sortValue: (row) => row.name,
            sortLabel: 'nama',
            cell: (row) => (
                <div className="space-y-0.5">
                    <p className="font-medium">{row.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{row.code}</p>
                </div>
            ),
        },
        {
            id: 'category',
            header: 'Kategori',
            cell: (row) => row.category_name ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'unit',
            header: 'Satuan',
            cell: (row) => row.unit_name ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'item_type',
            header: 'Jenis',
            cell: (row) => (
                <Badge variant={row.item_type === 'consumable' ? 'blue' : 'neutral'}>
                    {row.item_type_label}
                </Badge>
            ),
        },
        {
            id: 'minimum_stock',
            header: 'Stok minimum',
            align: 'right',
            sortValue: (row) => row.minimum_stock,
            sortLabel: 'stok minimum',
            cell: (row) => <span className="tabular-nums">{formatNumber(row.minimum_stock)}</span>,
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) => (
                <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="xs" asChild>
                        <Link
                            to={`/master/items/${row.id}/edit`}
                            data-testid={`item-edit-${row.id}`}
                        >
                            Ubah
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`item-delete-${row.id}`}
                    >
                        Hapus
                    </Button>
                </div>
            ),
        },
    ]

    return (
        <>
            <EntityList
                title="Barang"
                description="Kelola master barang, kategori, satuan, dan ambang stok minimumnya."
                addLabel="Tambah barang"
                addHref="/master/items/new"
                addTestId="item-add"
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari kode, nama, merek, atau model"
                searchLabel="Cari barang"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `item-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada barang"
                emptyDescription="Tambahkan barang agar pengadaan dan stok bisa dicatat."
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/items/${id}`)
                    list.reload()
                }}
            />
        </>
    )
}
