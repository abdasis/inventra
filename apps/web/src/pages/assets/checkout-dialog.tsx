import { useEffect, useMemo, useState } from 'react'

import { Field, fieldDescriptionId } from '@/components/form/field'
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
import { Input } from '@/components/ui/input'
import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Asset, Employee, Location } from '@/types/domain'
import { FormAlert } from '@/pages/shared/form-alert'

type CheckoutDialogProps = {
    open: boolean
    asset: Asset
    locations: Location[]
    employees: Employee[]
    onOpenChange: (open: boolean) => void
    onSaved: (message: string) => void
}

const RECIPIENT_FIELD_ID = 'asset-checkout-recipient'
const EMPLOYEE_LIST_ID = 'asset-checkout-employees'

export function CheckoutDialog({
    open,
    asset,
    locations,
    employees,
    onOpenChange,
    onSaved,
}: CheckoutDialogProps) {
    const [recipientName, setRecipientName] = useState('')
    const [targetLocationId, setTargetLocationId] = useState('')
    const [notes, setNotes] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (open) return

        setRecipientName('')
        setTargetLocationId('')
        setNotes('')
        setErrors({})
        setFormError(null)
        setIsSubmitting(false)
    }, [open])

    const locationOptions = useMemo(
        () =>
            locations.map((location) => ({
                value: String(location.id),
                label: location.building
                    ? `${location.name} — ${location.building}`
                    : location.name,
            })),
        [locations]
    )

    const submit = async () => {
        if (isSubmitting) return

        const nextErrors: Record<string, string> = {}
        if (!recipientName.trim()) nextErrors.recipient_name = 'Nama penerima wajib diisi.'
        if (!targetLocationId) nextErrors.target_location_id = 'Lokasi target wajib dipilih.'

        setErrors(nextErrors)
        setFormError(null)

        if (Object.keys(nextErrors).length > 0) {
            window.requestAnimationFrame(() => {
                document.getElementById(RECIPIENT_FIELD_ID)?.focus()
            })
            return
        }

        setIsSubmitting(true)

        try {
            await api.post<ApiEnvelope<Asset>>(`/assets/${asset.id}/checkout`, {
                recipient_name: recipientName.trim(),
                target_location_id: Number(targetLocationId),
                notes: notes.trim() === '' ? null : notes.trim(),
            })
            onSaved(`Aset ${asset.asset_code} berhasil diserahkan.`)
            onOpenChange(false)
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                setErrors(caught.fields ?? {})
                setFormError(caught.message)

                const firstField = Object.keys(caught.fields ?? {})[0]
                const fieldId =
                    firstField === 'target_location_id'
                        ? 'asset-checkout-target-location'
                        : firstField === 'recipient_name'
                          ? RECIPIENT_FIELD_ID
                          : null

                if (fieldId) {
                    window.requestAnimationFrame(() => {
                        document.getElementById(fieldId)?.focus()
                    })
                }
            } else {
                setFormError('Gagal menyimpan serah terima. Coba lagi ya.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    const recipientError = errors.recipient_name
    const describedBy = fieldDescriptionId(RECIPIENT_FIELD_ID)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid="asset-checkout-dialog">
                <DialogHeader>
                    <DialogTitle>Serah terima aset</DialogTitle>
                    <DialogDescription>
                        {asset.name} ({asset.asset_code}) akan berpindah pemegang dan statusnya
                        menjadi dipakai.
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="asset-checkout-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void submit()
                    }}
                >
                    <Field
                        id={RECIPIENT_FIELD_ID}
                        label="Nama penerima"
                        hint="Pilih karyawan aktif atau tulis nama penerima lain."
                        error={recipientError}
                    >
                        <Input
                            id={RECIPIENT_FIELD_ID}
                            list={EMPLOYEE_LIST_ID}
                            value={recipientName}
                            onChange={(event) => {
                                setRecipientName(event.target.value)
                                setErrors((previous) => ({ ...previous, recipient_name: '' }))
                            }}
                            placeholder="Cari atau tulis nama penerima"
                            autoComplete="off"
                            aria-invalid={recipientError ? true : undefined}
                            aria-describedby={describedBy}
                            disabled={isSubmitting}
                            data-testid="asset-checkout-recipient-input"
                        />
                    </Field>

                    <datalist id={EMPLOYEE_LIST_ID}>
                        {employees.map((employee) => (
                            <option key={employee.id} value={employee.name} />
                        ))}
                    </datalist>

                    <SelectInput
                        id="asset-checkout-target-location"
                        label="Lokasi target"
                        value={targetLocationId}
                        onChange={(value) => {
                            setTargetLocationId(value)
                            setErrors((previous) => ({ ...previous, target_location_id: '' }))
                        }}
                        options={locationOptions}
                        placeholder="Pilih lokasi penempatan"
                        error={errors.target_location_id}
                        disabled={isSubmitting}
                        required
                        testId="asset-checkout-target-location-input"
                    />

                    <TextareaInput
                        label="Catatan serah terima"
                        value={notes}
                        onChange={setNotes}
                        placeholder="Contoh: dipinjamkan untuk kegiatan lapangan"
                        rows={3}
                        disabled={isSubmitting}
                        testId="asset-checkout-notes-input"
                    />

                    {formError ? <FormAlert testId="asset-checkout-error">{formError}</FormAlert> : null}
                </form>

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
                        form="asset-checkout-form"
                        disabled={isSubmitting}
                        data-testid="asset-checkout-submit"
                    >
                        {isSubmitting ? 'Menyimpan...' : 'Serahkan aset'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
