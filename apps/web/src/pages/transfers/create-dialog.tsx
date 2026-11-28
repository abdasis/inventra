import { useEffect, useState } from 'react'

import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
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
import { todayIsoDate } from '@/lib/date'
import { FormAlert } from '@/pages/shared/form-alert'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import type { Location } from '@/types/domain'

export type TransferCreatePayload = {
    asset_id: number
    to_location_id: number
    transfer_date: string
    reason: string | null
    notes: string | null
}

type TransferCreateDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    assetOptions: { value: string; label: string }[]
    locations: Location[]
    optionsLoading?: boolean
    onSubmit: (payload: TransferCreatePayload) => Promise<void>
}

export function TransferCreateDialog({
    open,
    onOpenChange,
    assetOptions,
    locations,
    optionsLoading,
    onSubmit,
}: TransferCreateDialogProps) {
    const form = useOperationForm()
    const [assetId, setAssetId] = useState('')
    const [toLocationId, setToLocationId] = useState('')
    const [transferDate, setTransferDate] = useState(todayIsoDate())
    const [reason, setReason] = useState('')
    const [notes, setNotes] = useState('')

    useEffect(() => {
        if (!open) return
        setAssetId('')
        setToLocationId('')
        setTransferDate(todayIsoDate())
        setReason('')
        setNotes('')
        form.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    useFocusFirstError(form.fieldErrors, [
        { field: 'asset_id', id: 'transfer-asset' },
        { field: 'to_location_id', id: 'transfer-to-location' },
        { field: 'transfer_date', id: 'transfer-date' },
        { field: 'reason', id: 'transfer-reason' },
    ])

    const handleSubmit = async () => {
        const success = await form.submit(async () => {
            await onSubmit({
                asset_id: Number(assetId),
                to_location_id: Number(toLocationId),
                transfer_date: transferDate,
                reason: reason.trim() || null,
                notes: notes.trim() || null,
            })
        })

        if (success) onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[520px]" data-testid="transfer-create-dialog">
                <DialogHeader>
                    <DialogTitle>Catat mutasi aset</DialogTitle>
                    <DialogDescription>
                        Mutasi disimpan sebagai menunggu sampai diselesaikan dari daftar.
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="transfer-create-form"
                    data-testid="transfer-create-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {form.formError ? (
                        <FormAlert testId="transfer-create-error">{form.formError}</FormAlert>
                    ) : null}

                    <SelectInput
                        id="transfer-asset"
                        label="Aset"
                        value={assetId}
                        onChange={setAssetId}
                        options={assetOptions}
                        placeholder={optionsLoading ? 'Memuat aset...' : 'Pilih aset'}
                        hint="Aset yang sudah dihapus tidak dapat dimutasi."
                        error={form.fieldErrors.asset_id}
                        disabled={form.isSubmitting || optionsLoading}
                        required
                        testId="transfer-asset"
                    />

                    <SelectInput
                        id="transfer-to-location"
                        label="Lokasi tujuan"
                        value={toLocationId}
                        onChange={setToLocationId}
                        options={locations.map((location) => ({
                            value: String(location.id),
                            label: location.name,
                        }))}
                        placeholder="Pilih lokasi tujuan"
                        error={form.fieldErrors.to_location_id}
                        disabled={form.isSubmitting || optionsLoading}
                        required
                        testId="transfer-to-location"
                    />

                    <DateInput
                        id="transfer-date"
                        label="Tanggal mutasi"
                        value={transferDate}
                        onChange={setTransferDate}
                        error={form.fieldErrors.transfer_date}
                        disabled={form.isSubmitting}
                        testId="transfer-date"
                    />

                    <TextInput
                        id="transfer-reason"
                        label="Alasan mutasi"
                        value={reason}
                        onChange={setReason}
                        placeholder="Contoh: relokasi ruang kerja"
                        error={form.fieldErrors.reason}
                        disabled={form.isSubmitting}
                        testId="transfer-reason"
                    />

                    <TextareaInput
                        id="transfer-notes"
                        label="Catatan"
                        value={notes}
                        onChange={setNotes}
                        placeholder="Keterangan tambahan untuk pelaksana."
                        rows={3}
                        error={form.fieldErrors.notes}
                        disabled={form.isSubmitting}
                        testId="transfer-notes"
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
                        form="transfer-create-form"
                        disabled={form.isSubmitting}
                        data-testid="transfer-create-submit"
                    >
                        {form.isSubmitting ? 'Menyimpan...' : 'Catat mutasi'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
