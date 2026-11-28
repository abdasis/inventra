import { useEffect, useRef, useState } from 'react'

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
import { FormAlert } from '@/pages/shared/form-alert'
import type { Purchase } from '@/types/domain'

type CancelDialogProps = {
    open: boolean
    purchase: Purchase | null
    onOpenChange: (open: boolean) => void
    onCancelled: (message: string) => void
}

export function CancelDialog({ open, purchase, onOpenChange, onCancelled }: CancelDialogProps) {
    const [reason, setReason] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submitLock = useRef(false)

    useEffect(() => {
        if (!open) return
        setReason('')
        setError(null)
        setFormError(null)
        setIsSubmitting(false)
    }, [open])

    const handleSubmit = async () => {
        if (!purchase || submitLock.current) return

        if (reason.trim() === '') {
            setError('Alasan pembatalan wajib diisi.')
            return
        }

        setError(null)
        setFormError(null)
        submitLock.current = true
        setIsSubmitting(true)

        try {
            await api.post(`/purchases/${purchase.id}/cancel`, { reason: reason.trim() })
            onCancelled('Pembelian berhasil dibatalkan.')
            onOpenChange(false)
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                setError(caught.fields?.reason ?? null)
                setFormError(caught.message)
            } else {
                setFormError('Gagal membatalkan pembelian. Coba lagi ya.')
            }
        } finally {
            submitLock.current = false
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid="cancel-dialog">
                <DialogHeader>
                    <DialogTitle>Batalkan pembelian?</DialogTitle>
                    <DialogDescription>
                        {purchase
                            ? `Pembelian ${purchase.purchase_number} akan dibatalkan dan tidak dapat dilanjutkan kembali.`
                            : ''}
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="purchase-cancel-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    <TextareaInput
                        id="purchase-cancel-reason"
                        label="Alasan pembatalan"
                        value={reason}
                        onChange={(value) => {
                            setReason(value)
                            setError(null)
                        }}
                        placeholder="Contoh: supplier tidak dapat memenuhi pesanan"
                        error={error ?? undefined}
                        rows={3}
                        disabled={isSubmitting}
                        required
                        testId="cancel-reason-input"
                    />
                    {formError ? <FormAlert testId="cancel-form-error">{formError}</FormAlert> : null}
                </form>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Tidak jadi
                    </Button>
                    <Button
                        type="submit"
                        form="purchase-cancel-form"
                        variant="destructive"
                        disabled={isSubmitting}
                        data-testid="cancel-submit"
                    >
                        {isSubmitting ? 'Membatalkan...' : 'Ya, batalkan'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
