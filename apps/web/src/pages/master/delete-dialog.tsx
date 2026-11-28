import { useEffect, useState } from 'react'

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
import type { DeleteTarget } from '@/pages/master/master-types'

type DeleteDialogProps = {
    target: DeleteTarget | null
    onClose: () => void
    onConfirm: (id: number) => Promise<void>
}

/** Konfirmasi hapus destruktif; pesan penolakan server (mis. 422 masih dipakai) ditampilkan apa adanya. */
export function DeleteDialog({ target, onClose, onConfirm }: DeleteDialogProps) {
    const [error, setError] = useState<string | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    useEffect(() => {
        setError(null)
    }, [target?.id])

    const handleConfirm = async () => {
        if (!target) return

        setError(null)
        setIsDeleting(true)
        try {
            await onConfirm(target.id)
            onClose()
        } catch (requestError: unknown) {
            setError(
                requestError instanceof ApiError
                    ? requestError.message
                    : 'Gagal menghapus data. Coba lagi ya.'
            )
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <Dialog
            open={target !== null}
            onOpenChange={(open) => {
                if (!open && !isDeleting) onClose()
            }}
        >
            <DialogContent className="sm:max-w-[440px]" data-testid="delete-dialog">
                <DialogHeader>
                    <DialogTitle>Hapus data ini?</DialogTitle>
                    <DialogDescription>
                        {target
                            ? `${target.label} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
                            : ''}
                    </DialogDescription>
                </DialogHeader>

                {error ? <FormAlert testId="delete-error">{error}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isDeleting}
                        data-testid="delete-cancel"
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void handleConfirm()}
                        disabled={isDeleting}
                        data-testid="delete-confirm"
                    >
                        {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
