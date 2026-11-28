import { useState } from 'react'

import type { DataTableColumn } from '@/components/datatable/types'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { api } from '@/lib/api'
import { DeleteDialog } from '@/pages/master/delete-dialog'
import { EntityList } from '@/pages/master/entity-list'
import { EntityModal } from '@/pages/master/entity-modal'
import {
    emptyOrNull,
    type DeleteTarget,
    type MasterUnit,
} from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { useMasterList } from '@/pages/master/use-master-list'
import { FormAlert } from '@/pages/shared/form-alert'

type UnitFormValues = {
    code: string
    name: string
    description: string
}

function validateUnit(values: UnitFormValues) {
    const errors: Record<string, string> = {}

    if (!values.code.trim()) errors.code = 'Kode satuan wajib diisi.'
    else if (values.code.trim().length > 32) errors.code = 'Kode satuan maksimal 32 karakter.'

    if (!values.name.trim()) errors.name = 'Nama satuan wajib diisi.'
    else if (values.name.trim().length > 128) errors.name = 'Nama satuan maksimal 128 karakter.'

    return errors
}

function UnitModal({
    open,
    onOpenChange,
    unit,
    onSaved,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    unit: MasterUnit | null
    onSaved: () => void
}) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<UnitFormValues>(
            {
                code: unit?.code ?? '',
                name: unit?.name ?? '',
                description: unit?.description ?? '',
            },
            validateUnit,
            async (form) => {
                const payload = {
                    code: form.code.trim(),
                    name: form.name.trim(),
                    description: emptyOrNull(form.description),
                }

                if (unit) await api.put(`/units/${unit.id}`, payload)
                else await api.post('/units', payload)

                onSaved()
            }
        )

    return (
        <EntityModal
            open={open}
            onOpenChange={onOpenChange}
            title={unit ? 'Ubah satuan' : 'Tambah satuan'}
            description="Satuan dipakai untuk menghitung jumlah barang dan stok."
            testId="unit-modal"
        >
            <form noValidate
                className="space-y-4"
                data-testid="unit-form"
                onSubmit={(event) => {
                    event.preventDefault()
                    void handleSubmit()
                }}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                        id="unit-code"
                        label="Kode satuan"
                        value={values.code}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, code: value }))
                            clearFieldError('code')
                        }}
                        placeholder="PCS"
                        error={errors.code}
                        disabled={isSubmitting}
                        maxLength={32}
                        required
                        testId="unit-code-input"
                    />
                    <TextInput
                        id="unit-name"
                        label="Nama satuan"
                        value={values.name}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, name: value }))
                            clearFieldError('name')
                        }}
                        placeholder="Pcs"
                        error={errors.name}
                        disabled={isSubmitting}
                        maxLength={128}
                        required
                        testId="unit-name-input"
                    />
                    <TextareaInput
                        id="unit-description"
                        label="Deskripsi"
                        value={values.description}
                        onChange={(value) =>
                            setValues((previous) => ({ ...previous, description: value }))
                        }
                        placeholder="Keterangan singkat satuan"
                        rows={2}
                        disabled={isSubmitting}
                        className="sm:col-span-2"
                        testId="unit-description-input"
                    />
                </div>

                {formError ? <FormAlert testId="unit-form-error">{formError}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={isSubmitting} data-testid="unit-submit">
                        {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </EntityModal>
    )
}

export default function UnitsPage() {
    const list = useMasterList<MasterUnit>('/units')
    const [modalOpen, setModalOpen] = useState(false)
    const [editTarget, setEditTarget] = useState<MasterUnit | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const columns: DataTableColumn<MasterUnit>[] = [
        {
            id: 'code',
            header: 'Kode',
            sortValue: (row) => row.code,
            sortLabel: 'kode',
            cell: (row) => <span className="font-mono text-xs">{row.code}</span>,
        },
        {
            id: 'name',
            header: 'Nama',
            sortValue: (row) => row.name,
            sortLabel: 'nama',
            cell: (row) => <span className="font-medium">{row.name}</span>,
        },
        {
            id: 'description',
            header: 'Deskripsi',
            cell: (row) =>
                row.description ? (
                    <span className="text-muted-foreground">{row.description}</span>
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
        },
        {
            id: 'actions',
            header: '',
            align: 'right',
            cell: (row) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                            setEditTarget(row)
                            setModalOpen(true)
                        }}
                        data-testid={`unit-edit-${row.id}`}
                    >
                        Ubah
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`unit-delete-${row.id}`}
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
                title="Satuan"
                description="Kelola satuan pengukuran barang seperti pcs, rim, atau box."
                addLabel="Tambah satuan"
                addTestId="unit-add"
                onAdd={() => {
                    setEditTarget(null)
                    setModalOpen(true)
                }}
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari kode atau nama satuan"
                searchLabel="Cari satuan"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `unit-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada satuan"
                emptyDescription="Tambahkan satuan agar barang bisa dihitung dengan benar."
            />

            <UnitModal
                key={`${modalOpen ? 'open' : 'closed'}-${editTarget?.id ?? 'new'}`}
                open={modalOpen}
                onOpenChange={setModalOpen}
                unit={editTarget}
                onSaved={() => {
                    setModalOpen(false)
                    list.reload()
                }}
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/units/${id}`)
                    list.reload()
                }}
            />
        </>
    )
}
