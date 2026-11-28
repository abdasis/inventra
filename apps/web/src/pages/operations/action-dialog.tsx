import { useEffect, useState } from 'react'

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
import { ApiError } from '@/lib/api'
import { FormAlert } from '@/pages/shared/form-alert'

type ActionDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    confirmLabel: string
    testId: string
    requireReason?: boolean
    reasonLabel?: string
    onSubmit: (reason: string) => Promise<void>
}

/** Konfirmasi aksi baris; alasan diwajibkan untuk aksi yang membatalkan. */
export function ActionDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel,
    testId,
    requireReason = false,
    reasonLabel = 'Alasan',
    onSubmit,
}: ActionDialogProps) {
    const [reason, setReason] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const reasonId = `${testId}-reason`

    useEffect(() => {
        if (!open) return
        setReason('')
        setError(null)
        setIsSubmitting(false)
    }, [open])

    useEffect(() => {
        if (error && requireReason) document.getElementById(reasonId)?.focus()
    }, [error, requireReason, reasonId])

    const handleSubmit = async () => {
        const trimmed = reason.trim()

        if (requireReason && !trimmed) {
            setError('Alasan wajib diisi.')
            return
        }

        setError(null)
        setIsSubmitting(true)

        try {
            await onSubmit(trimmed)
            onOpenChange(false)
        } catch (cause: unknown) {
            setError(
                cause instanceof ApiError
                    ? (cause.fields?.reason ?? cause.message)
                    : 'Gagal memproses. Coba lagi ya.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid={testId}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                <form noValidate
                    id={`${testId}-form`}
                    data-testid={`${testId}-form`}
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {requireReason ? (
                        <TextareaInput
                            id={reasonId}
                            label={reasonLabel}
                            value={reason}
                            onChange={(value) => {
                                setReason(value)
                                setError(null)
                            }}
                            placeholder="Tulis alasan agar riwayatnya jelas."
                            rows={3}
                            error={error ?? undefined}
                            disabled={isSubmitting}
                            required
                            testId={reasonId}
                        />
                    ) : error ? (
                        <FormAlert testId={`${testId}-error`}>{error}</FormAlert>
                    ) : null}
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
                        form={`${testId}-form`}
                        variant={requireReason ? 'destructive' : 'default'}
                        disabled={isSubmitting}
                        data-testid={`${testId}-submit`}
                    >
                        {isSubmitting ? 'Memproses...' : confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
