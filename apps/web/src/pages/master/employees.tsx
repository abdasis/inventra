import { useState } from 'react'
import { Link } from 'react-router-dom'

import type { DataTableColumn } from '@/components/datatable/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { DeleteDialog } from '@/pages/master/delete-dialog'
import { EntityList } from '@/pages/master/entity-list'
import { type DeleteTarget, type MasterEmployee } from '@/pages/master/master-types'
import { useMasterList } from '@/pages/master/use-master-list'

export default function EmployeesPage() {
    const list = useMasterList<MasterEmployee>('/employees')
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const columns: DataTableColumn<MasterEmployee>[] = [
        {
            id: 'name',
            header: 'Karyawan',
            sortValue: (row) => row.name,
            sortLabel: 'nama',
            cell: (row) => (
                <div className="space-y-0.5">
                    <p className="font-medium">{row.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                        {row.employee_number}
                    </p>
                </div>
            ),
        },
        {
            id: 'department',
            header: 'Departemen',
            cell: (row) => row.department ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'position',
            header: 'Jabatan',
            cell: (row) => row.position ?? <span className="text-muted-foreground">—</span>,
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
                            to={`/master/employees/${row.id}/edit`}
                            data-testid={`employee-edit-${row.id}`}
                        >
                            Ubah
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`employee-delete-${row.id}`}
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
                title="Karyawan"
                description="Kelola data karyawan yang bisa dipilih sebagai pemegang aset."
                addLabel="Tambah karyawan"
                addHref="/master/employees/new"
                addTestId="employee-add"
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari nomor, nama, departemen, atau email"
                searchLabel="Cari karyawan"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `employee-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada karyawan"
                emptyDescription="Tambahkan karyawan agar aset bisa diserahterimakan."
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/employees/${id}`)
                    list.reload()
                }}
            />
        </>
    )
}
