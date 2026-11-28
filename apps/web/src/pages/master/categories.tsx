import { useMemo, useState } from 'react'

import { SelectInput } from '@/components/form/select-input'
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
    toSelectOptions,
    type DeleteTarget,
    type MasterCategory,
    type SelectOption,
} from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { useMasterList } from '@/pages/master/use-master-list'
import type { DataTableColumn } from '@/components/datatable/types'
import { FormAlert } from '@/pages/shared/form-alert'

type CategoryFormValues = {
    code: string
    name: string
    parent_id: string
    description: string
}

function validateCategory(values: CategoryFormValues) {
    const errors: Record<string, string> = {}

    if (!values.code.trim()) errors.code = 'Kode kategori wajib diisi.'
    else if (values.code.trim().length > 32) errors.code = 'Kode kategori maksimal 32 karakter.'

    if (!values.name.trim()) errors.name = 'Nama kategori wajib diisi.'
    else if (values.name.trim().length > 128) errors.name = 'Nama kategori maksimal 128 karakter.'

    return errors
}

function CategoryModal({
    open,
    onOpenChange,
    category,
    parentOptions,
    onSaved,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    category: MasterCategory | null
    parentOptions: SelectOption[]
    onSaved: () => void
}) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<CategoryFormValues>(
            {
                code: category?.code ?? '',
                name: category?.name ?? '',
                parent_id: category?.parent_id ? String(category.parent_id) : '',
                description: category?.description ?? '',
            },
            validateCategory,
            async (form) => {
                const payload = {
                    code: form.code.trim(),
                    name: form.name.trim(),
                    parent_id: form.parent_id ? Number(form.parent_id) : null,
                    description: emptyOrNull(form.description),
                }

                if (category) await api.put(`/categories/${category.id}`, payload)
                else await api.post('/categories', payload)

                onSaved()
            }
        )

    const options = parentOptions.filter((option) => option.value !== String(category?.id ?? ''))

    return (
        <EntityModal
            open={open}
            onOpenChange={onOpenChange}
            title={category ? 'Ubah kategori' : 'Tambah kategori'}
            description="Kelompokkan barang dan aset agar laporan lebih rapi."
            testId="category-modal"
        >
            <form noValidate
                className="space-y-4"
                data-testid="category-form"
                onSubmit={(event) => {
                    event.preventDefault()
                    void handleSubmit()
                }}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                        id="category-code"
                        label="Kode kategori"
                        value={values.code}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, code: value }))
                            clearFieldError('code')
                        }}
                        placeholder="CAT-IT"
                        error={errors.code}
                        disabled={isSubmitting}
                        maxLength={32}
                        required
                        testId="category-code-input"
                    />
                    <TextInput
                        id="category-name"
                        label="Nama kategori"
                        value={values.name}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, name: value }))
                            clearFieldError('name')
                        }}
                        placeholder="Perangkat IT"
                        error={errors.name}
                        disabled={isSubmitting}
                        maxLength={128}
                        required
                        testId="category-name-input"
                    />
                    <SelectInput
                        id="category-parent"
                        label="Kategori induk"
                        value={values.parent_id}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, parent_id: value }))
                            clearFieldError('parent_id')
                        }}
                        options={options}
                        placeholder="Tanpa kategori induk"
                        hint="Kosongkan bila kategori ini berada di tingkat teratas."
                        error={errors.parent_id}
                        disabled={isSubmitting}
                        className="sm:col-span-2"
                        testId="category-parent-input"
                    />
                    <TextareaInput
                        id="category-description"
                        label="Deskripsi"
                        value={values.description}
                        onChange={(value) =>
                            setValues((previous) => ({ ...previous, description: value }))
                        }
                        placeholder="Keterangan singkat kategori"
                        rows={2}
                        disabled={isSubmitting}
                        className="sm:col-span-2"
                        testId="category-description-input"
                    />
                </div>

                {formError ? <FormAlert testId="category-form-error">{formError}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        data-testid="category-submit"
                    >
                        {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </EntityModal>
    )
}

export default function CategoriesPage() {
    const list = useMasterList<MasterCategory>('/categories')
    const parents = useMasterList<MasterCategory>('/categories')
    const [modalOpen, setModalOpen] = useState(false)
    const [editTarget, setEditTarget] = useState<MasterCategory | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const parentNames = useMemo(
        () => new Map(parents.data.map((category) => [category.id, category.name])),
        [parents.data]
    )
    const parentOptions = useMemo(() => toSelectOptions(parents.data), [parents.data])

    const reloadAll = () => {
        list.reload()
        parents.reload()
    }

    const openCreate = () => {
        setEditTarget(null)
        setModalOpen(true)
    }

    const openEdit = (category: MasterCategory) => {
        setEditTarget(category)
        setModalOpen(true)
    }

    const columns: DataTableColumn<MasterCategory>[] = [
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
            id: 'parent',
            header: 'Induk',
            cell: (row) =>
                row.parent_id ? (
                    (parentNames.get(row.parent_id) ?? '—')
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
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
                        onClick={() => openEdit(row)}
                        data-testid={`category-edit-${row.id}`}
                    >
                        Ubah
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`category-delete-${row.id}`}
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
                title="Kategori"
                description="Kelola kategori barang dan aset beserta hierarki induknya."
                addLabel="Tambah kategori"
                addTestId="category-add"
                onAdd={openCreate}
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari kode atau nama kategori"
                searchLabel="Cari kategori"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `category-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada kategori"
                emptyDescription="Tambahkan kategori pertama agar barang bisa dikelompokkan."
            />

            <CategoryModal
                key={`${modalOpen ? 'open' : 'closed'}-${editTarget?.id ?? 'new'}`}
                open={modalOpen}
                onOpenChange={setModalOpen}
                category={editTarget}
                parentOptions={parentOptions}
                onSaved={() => {
                    setModalOpen(false)
                    reloadAll()
                }}
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/categories/${id}`)
                    reloadAll()
                }}
            />
        </>
    )
}
