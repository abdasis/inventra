import { useEffect, useState } from 'react'

import { SelectInput } from '@/components/form/select-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { FormAlert } from '@/pages/shared/form-alert'
import { HolderSelect } from '@/pages/operations/holder-select'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import { CONDITION_OPTIONS } from '@/pages/operations/use-operation-options'
import type { Employee, Location } from '@/types/domain'

export type AssignmentCreatePayload = {
    asset_id: number
    employee_id: number | null
    received_by_name: string | null
    location_id: number
    condition_out: string | null
    notes: string | null
}

type AssignmentCreateDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    assetOptions: { value: string; label: string }[]
    locations: Location[]
    employees: Employee[]
    optionsLoading?: boolean
    onSubmit: (payload: AssignmentCreatePayload) => Promise<void>
}

export function AssignmentCreateDialog({
    open,
    onOpenChange,
    assetOptions,
    locations,
    employees,
    optionsLoading,
    onSubmit,
}: AssignmentCreateDialogProps) {
    const form = useOperationForm()
    const [assetId, setAssetId] = useState('')
    const [holder, setHolder] = useState('')
    const [holderName, setHolderName] = useState('')
    const [locationId, setLocationId] = useState('')
    const [condition, setCondition] = useState('good')
    const [notes, setNotes] = useState('')

    useEffect(() => {
        if (!open) return
        setAssetId('')
        setHolder('')
        setHolderName('')
        setLocationId('')
        setCondition('good')
        setNotes('')
        form.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    useFocusFirstError(form.fieldErrors, [
        { field: 'asset_id', id: 'assignment-asset' },
        { field: 'employee_id', id: 'assignment-holder' },
        { field: 'holder', id: 'assignment-holder' },
        { field: 'received_by_name', id: 'assignment-holder-name' },
        { field: 'location_id', id: 'assignment-location' },
        { field: 'condition_out', id: 'assignment-condition' },
    ])

    const handleSubmit = async () => {
        if (!holder) {
            form.setFieldErrors({ holder: 'Pilih pemegang terlebih dahulu.' })
            return
        }

        if (holder === 'free' && !holderName.trim()) {
            form.setFieldErrors({ received_by_name: 'Nama penerima wajib diisi.' })
            return
        }

        const employeeId = holder.startsWith('emp:') ? Number(holder.slice(4)) : null

        const success = await form.submit(async () => {
            await onSubmit({
                asset_id: Number(assetId),
                employee_id: employeeId,
                received_by_name: holder === 'free' ? holderName.trim() || null : null,
                location_id: Number(locationId),
                condition_out: condition || null,
                notes: notes.trim() || null,
            })
        })

        if (success) onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-[520px]"
                data-testid="assignment-create-dialog"
            >
                <DialogHeader>
                    <DialogTitle>Catat penempatan aset</DialogTitle>
                    <DialogDescription>
                        Aset yang ditempatkan langsung berpindah pemegang dan lokasi.
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="assignment-create-form"
                    data-testid="assignment-create-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {form.formError ? (
                        <FormAlert testId="assignment-create-error">{form.formError}</FormAlert>
                    ) : null}

                    <SelectInput
                        id="assignment-asset"
                        label="Aset"
                        value={assetId}
                        onChange={setAssetId}
                        options={assetOptions}
                        placeholder={
                            optionsLoading ? 'Memuat aset...' : 'Pilih aset yang tersedia'
                        }
                        hint="Hanya aset berstatus tersedia yang dapat ditempatkan."
                        error={form.fieldErrors.asset_id}
                        disabled={form.isSubmitting || optionsLoading}
                        required
                        testId="assignment-asset"
                    />

                    <HolderSelect
                        idPrefix="assignment"
                        employeeLabel="Pemegang"
                        nameLabel="Nama penerima"
                        nameFieldKey="received_by_name"
                        holder={holder}
                        onHolderChange={setHolder}
                        holderName={holderName}
                        onHolderNameChange={setHolderName}
                        employees={employees}
                        errors={form.fieldErrors}
                        disabled={form.isSubmitting || optionsLoading}
                    />

                    <SelectInput
                        id="assignment-location"
                        label="Lokasi penempatan"
                        value={locationId}
                        onChange={setLocationId}
                        options={locations.map((location) => ({
                            value: String(location.id),
                            label: location.name,
                        }))}
                        placeholder="Pilih lokasi"
                        error={form.fieldErrors.location_id}
                        disabled={form.isSubmitting || optionsLoading}
                        required
                        testId="assignment-location"
                    />

                    <SelectInput
                        id="assignment-condition"
                        label="Kondisi saat diserahkan"
                        value={condition}
                        onChange={setCondition}
                        options={CONDITION_OPTIONS}
                        error={form.fieldErrors.condition_out}
                        disabled={form.isSubmitting}
                        testId="assignment-condition"
                    />

                    <TextareaInput
                        id="assignment-notes"
                        label="Catatan"
                        value={notes}
                        onChange={setNotes}
                        placeholder="Contoh: dilengkapi charger dan tas."
                        rows={3}
                        error={form.fieldErrors.notes}
                        disabled={form.isSubmitting}
                        testId="assignment-notes"
                    />
                </form>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={form.isSubmitting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="assignment-create-form"
                        disabled={form.isSubmitting}
                        data-testid="assignment-create-submit"
                    >
                        {form.isSubmitting ? 'Menyimpan...' : 'Catat penempatan'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
