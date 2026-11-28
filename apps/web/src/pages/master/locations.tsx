import { useState } from 'react'

import type { DataTableColumn } from '@/components/datatable/types'
import { TextInput } from '@/components/form/text-input'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { api } from '@/lib/api'
import { DeleteDialog } from '@/pages/master/delete-dialog'
import { EntityList } from '@/pages/master/entity-list'
import { EntityModal } from '@/pages/master/entity-modal'
import {
    emptyOrNull,
    type DeleteTarget,
    type MasterLocation,
} from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { useMasterList } from '@/pages/master/use-master-list'
import { FormAlert } from '@/pages/shared/form-alert'

type LocationFormValues = {
    code: string
    name: string
    building: string
    floor: string
}

function validateLocation(values: LocationFormValues) {
    const errors: Record<string, string> = {}

    if (!values.code.trim()) errors.code = 'Kode lokasi wajib diisi.'
    else if (values.code.trim().length > 32) errors.code = 'Kode lokasi maksimal 32 karakter.'

    if (!values.name.trim()) errors.name = 'Nama lokasi wajib diisi.'
    else if (values.name.trim().length > 128) errors.name = 'Nama lokasi maksimal 128 karakter.'

    if (values.building.trim().length > 128) errors.building = 'Gedung maksimal 128 karakter.'
    if (values.floor.trim().length > 32) errors.floor = 'Lantai maksimal 32 karakter.'

    return errors
}

function LocationModal({
    open,
    onOpenChange,
    location,
    onSaved,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    location: MasterLocation | null
    onSaved: () => void
}) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<LocationFormValues>(
            {
                code: location?.code ?? '',
                name: location?.name ?? '',
                building: location?.building ?? '',
                floor: location?.floor ?? '',
            },
            validateLocation,
            async (form) => {
                const payload = {
                    code: form.code.trim(),
                    name: form.name.trim(),
                    building: emptyOrNull(form.building),
                    floor: emptyOrNull(form.floor),
                }

                if (location) await api.put(`/locations/${location.id}`, payload)
                else await api.post('/locations', payload)

                onSaved()
            }
        )

    return (
        <EntityModal
            open={open}
            onOpenChange={onOpenChange}
            title={location ? 'Ubah lokasi' : 'Tambah lokasi'}
            description="Lokasi menandai tempat penyimpanan dan penempatan aset."
            testId="location-modal"
        >
            <form noValidate
                className="space-y-4"
                data-testid="location-form"
                onSubmit={(event) => {
                    event.preventDefault()
                    void handleSubmit()
                }}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                        id="location-code"
                        label="Kode lokasi"
                        value={values.code}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, code: value }))
                            clearFieldError('code')
                        }}
                        placeholder="LOC-GD-A"
                        error={errors.code}
                        disabled={isSubmitting}
                        maxLength={32}
                        required
                        testId="location-code-input"
                    />
                    <TextInput
                        id="location-name"
                        label="Nama lokasi"
                        value={values.name}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, name: value }))
                            clearFieldError('name')
                        }}
                        placeholder="Ruang Server"
                        error={errors.name}
                        disabled={isSubmitting}
                        maxLength={128}
                        required
                        testId="location-name-input"
                    />
                    <TextInput
                        id="location-building"
                        label="Gedung"
                        value={values.building}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, building: value }))
                            clearFieldError('building')
                        }}
                        placeholder="Gedung A"
                        error={errors.building}
                        disabled={isSubmitting}
                        maxLength={128}
                        testId="location-building-input"
                    />
                    <TextInput
                        id="location-floor"
                        label="Lantai"
                        value={values.floor}
                        onChange={(value) => {
                            setValues((previous) => ({ ...previous, floor: value }))
                            clearFieldError('floor')
                        }}
                        placeholder="Lantai 3"
                        error={errors.floor}
                        disabled={isSubmitting}
                        maxLength={32}
                        testId="location-floor-input"
                    />
                </div>

                {formError ? <FormAlert testId="location-form-error">{formError}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={isSubmitting} data-testid="location-submit">
                        {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </EntityModal>
    )
}

export default function LocationsPage() {
    const list = useMasterList<MasterLocation>('/locations')
    const [modalOpen, setModalOpen] = useState(false)
    const [editTarget, setEditTarget] = useState<MasterLocation | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

    const columns: DataTableColumn<MasterLocation>[] = [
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
            id: 'building',
            header: 'Gedung',
            cell: (row) => row.building ?? <span className="text-muted-foreground">—</span>,
        },
        {
            id: 'floor',
            header: 'Lantai',
            cell: (row) => row.floor ?? <span className="text-muted-foreground">—</span>,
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
                        data-testid={`location-edit-${row.id}`}
                    >
                        Ubah
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="text-destructive"
                        onClick={() => setDeleteTarget({ id: row.id, label: row.name })}
                        data-testid={`location-delete-${row.id}`}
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
                title="Lokasi"
                description="Kelola gedung, lantai, dan ruang penyimpanan aset."
                addLabel="Tambah lokasi"
                addTestId="location-add"
                onAdd={() => {
                    setEditTarget(null)
                    setModalOpen(true)
                }}
                search={list.search}
                onSearchChange={list.setSearch}
                searchPlaceholder="Cari kode, nama, gedung, atau lantai"
                searchLabel="Cari lokasi"
                data={list.data}
                columns={columns}
                rowKey={(row) => row.id}
                rowTestId={(row) => `location-row-${row.id}`}
                isLoading={list.isLoading}
                error={list.error}
                onRetry={list.reload}
                emptyTitle="Belum ada lokasi"
                emptyDescription="Tambahkan lokasi agar aset bisa dicatat di tempat yang tepat."
            />

            <LocationModal
                key={`${modalOpen ? 'open' : 'closed'}-${editTarget?.id ?? 'new'}`}
                open={modalOpen}
                onOpenChange={setModalOpen}
                location={editTarget}
                onSaved={() => {
                    setModalOpen(false)
                    list.reload()
                }}
            />

            <DeleteDialog
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={async (id) => {
                    await api.del(`/locations/${id}`)
                    list.reload()
                }}
            />
        </>
    )
}
