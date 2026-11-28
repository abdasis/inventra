import { useEffect, useMemo, useState } from 'react'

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
import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Asset, Location } from '@/types/domain'
import { FormAlert } from '@/pages/shared/form-alert'

type CheckinDialogProps = {
    open: boolean
    asset: Asset
    locations: Location[]
    onOpenChange: (open: boolean) => void
    onSaved: (message: string) => void
}

export function CheckinDialog({
    open,
    asset,
    locations,
    onOpenChange,
    onSaved,
}: CheckinDialogProps) {
    const [returnLocationId, setReturnLocationId] = useState('')
    const [notes, setNotes] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (open) return

        setReturnLocationId('')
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

        if (!returnLocationId) {
            setErrors({ return_location_id: 'Lokasi penyimpanan wajib dipilih.' })
            setFormError(null)
            window.requestAnimationFrame(() => {
                document.getElementById('asset-checkin-return-location')?.focus()
            })
            return
        }

        setErrors({})
        setFormError(null)
        setIsSubmitting(true)

        try {
            await api.post<ApiEnvelope<Asset>>(`/assets/${asset.id}/checkin`, {
                return_location_id: Number(returnLocationId),
                notes: notes.trim() === '' ? null : notes.trim(),
            })
            onSaved(`Aset ${asset.asset_code} berhasil dikembalikan ke lokasi penyimpanan.`)
            onOpenChange(false)
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                setErrors(caught.fields ?? {})
                setFormError(caught.message)

                if (caught.fields?.return_location_id) {
                    window.requestAnimationFrame(() => {
                        document.getElementById('asset-checkin-return-location')?.focus()
                    })
                }
            } else {
                setFormError('Gagal menyimpan pengembalian. Coba lagi ya.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid="asset-checkin-dialog">
                <DialogHeader>
                    <DialogTitle>Kembalikan aset</DialogTitle>
                    <DialogDescription>
                        {asset.name} ({asset.asset_code}) dikembalikan dari pemegang dan statusnya
                        menjadi tersedia.
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="asset-checkin-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void submit()
                    }}
                >
                    <SelectInput
                        id="asset-checkin-return-location"
                        label="Lokasi penyimpanan"
                        value={returnLocationId}
                        onChange={(value) => {
                            setReturnLocationId(value)
                            setErrors((previous) => ({ ...previous, return_location_id: '' }))
                        }}
                        options={locationOptions}
                        placeholder="Pilih gudang atau ruang penyimpanan"
                        error={errors.return_location_id}
                        disabled={isSubmitting}
                        required
                        testId="asset-checkin-return-location-input"
                    />

                    <TextareaInput
                        label="Catatan pengembalian"
                        value={notes}
                        onChange={setNotes}
                        placeholder="Contoh: dikembalikan dalam kondisi lengkap"
                        rows={3}
                        disabled={isSubmitting}
                        testId="asset-checkin-notes-input"
                    />

                    {formError ? <FormAlert testId="asset-checkin-error">{formError}</FormAlert> : null}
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
                        form="asset-checkin-form"
                        disabled={isSubmitting}
                        data-testid="asset-checkin-submit"
                    >
                        {isSubmitting ? 'Menyimpan...' : 'Kembalikan aset'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
