import { useState } from 'react'
import { Link } from 'react-router-dom'

import type { DataTableColumn } from '@/components/datatable/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { DeleteDialog } from '@/pages/master/delete-dialog'
import { EntityList } from '@/pages/master/entity-list'
import { type DeleteTarget, type MasterSupplier } from '@/pages/master/master-types'
import { useMasterList } from '@/pages/master/use-master-list'

export default function SuppliersPage() {
    const list = useMasterList<MasterSupplier>('/suppliers')
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const columns: DataTableColumn<MasterSupplier>[] = [
        {
            id: 'name',
            header: 'Supplier',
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
            id: 'contact_person',
            header: 'Kontak',
            cell: (row) =>
                row.contact_person ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'phone',
            header: 'Telepon',
            cell: (row) => row.phone ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'email',
            header: 'Email',
            cell: (row) => row.email ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'is_active',
            header: 'Status',
            cell: (row) => (
                <Badge variant={row.is_active ? 'success' : 'neutral'}>
                    {row.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) => (
                <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="xs" asChild>
                        <Link
                            to={`/master/suppliers/${row.id}/edit`}
                            data-testid={`supplier-edit-${row.id}`}
                        >
                            Ubah
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`supplier-delete-${row.id}`}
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
                title="Supplier"
                description="Kelola data pemasok untuk keperluan pengadaan barang."
                addLabel="Tambah supplier"
                addHref="/master/suppliers/new"
                addTestId="supplier-add"
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari kode, nama, kontak, atau email"
                searchLabel="Cari supplier"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `supplier-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada supplier"
                emptyDescription="Tambahkan supplier agar pembelian barang bisa dicatat."
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/suppliers/${id}`)
                    list.reload()
                }}
            />
        </>
    )
}
