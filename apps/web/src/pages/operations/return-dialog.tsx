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
import { CONDITION_OPTIONS } from '@/pages/operations/use-operation-options'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import type { Location } from '@/types/domain'

export type ReturnPayload = {
    return_location_id: number
    condition_in: string | null
    notes: string | null
}

type ReturnDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    idPrefix: string
    title: string
    description: string
    locations: Location[]
    onSubmit: (payload: ReturnPayload) => Promise<void>
}

/** Pengembalian penempatan/peminjaman: lokasi simpan wajib, kondisi opsional. */
export function ReturnDialog({
    open,
    onOpenChange,
    idPrefix,
    title,
    description,
    locations,
    onSubmit,
}: ReturnDialogProps) {
    const form = useOperationForm()
    const [locationId, setLocationId] = useState('')
    const [condition, setCondition] = useState('')
    const [notes, setNotes] = useState('')

    const locationFieldId = `${idPrefix}-return-location`
    const conditionFieldId = `${idPrefix}-return-condition`

    useEffect(() => {
        if (!open) return
        setLocationId('')
        setCondition('')
        setNotes('')
        form.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    useFocusFirstError(form.fieldErrors, [
        { field: 'return_location_id', id: locationFieldId },
        { field: 'condition_in', id: conditionFieldId },
    ])

    const handleSubmit = async () => {
        const success = await form.submit(async () => {
            await onSubmit({
                return_location_id: Number(locationId),
                condition_in: condition || null,
                notes: notes.trim() || null,
            })
        })

        if (success) onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid={`${idPrefix}-return-dialog`}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                <form noValidate
                    id={`${idPrefix}-return-form`}
                    data-testid={`${idPrefix}-return-form`}
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {form.formError ? (
                        <FormAlert testId={`${idPrefix}-return-error`}>{form.formError}</FormAlert>
                    ) : null}

                    <SelectInput
                        id={locationFieldId}
                        label="Lokasi penyimpanan"
                        value={locationId}
                        onChange={setLocationId}
                        options={locations.map((location) => ({
                            value: String(location.id),
                            label: location.name,
                        }))}
                        placeholder="Pilih lokasi"
                        error={form.fieldErrors.return_location_id}
                        disabled={form.isSubmitting}
                        required
                        testId={locationFieldId}
                    />

                    <SelectInput
                        id={conditionFieldId}
                        label="Kondisi saat kembali"
                        value={condition}
                        onChange={setCondition}
                        options={CONDITION_OPTIONS}
                        placeholder="Ikuti kondisi aset saat ini"
                        hint="Kosongkan bila kondisi tidak berubah."
                        error={form.fieldErrors.condition_in}
                        disabled={form.isSubmitting}
                        testId={conditionFieldId}
                    />

                    <TextareaInput
                        id={`${idPrefix}-return-notes`}
                        label="Catatan"
                        value={notes}
                        onChange={setNotes}
                        placeholder="Contoh: unit dikembalikan lengkap dengan tas."
                        rows={3}
                        error={form.fieldErrors.notes}
                        disabled={form.isSubmitting}
                        testId={`${idPrefix}-return-notes`}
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
                        form={`${idPrefix}-return-form`}
                        disabled={form.isSubmitting}
                        data-testid={`${idPrefix}-return-submit`}
                    >
                        {form.isSubmitting ? 'Menyimpan...' : 'Catat pengembalian'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
