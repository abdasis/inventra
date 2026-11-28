import { useEffect, useRef, useState } from 'react'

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
import type { Asset } from '@/types/domain'
import { FormAlert } from '@/pages/shared/form-alert'

type DeleteDialogProps = {
    open: boolean
    asset: Asset
    onOpenChange: (open: boolean) => void
    onDeleted: () => void
}

export function DeleteAssetDialog({ open, asset, onOpenChange, onDeleted }: DeleteDialogProps) {
    const [formError, setFormError] = useState<string | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const cancelRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) {
            setFormError(null)
            setIsDeleting(false)
            return
        }

        // Aksi destruktif: fokus awal di tombol batal, bukan tombol hapus.
        window.requestAnimationFrame(() => cancelRef.current?.focus())
    }, [open])

    const confirmDelete = async () => {
        if (isDeleting) return

        setIsDeleting(true)
        setFormError(null)

        try {
            await api.del<void>(`/assets/${asset.id}`)
            onOpenChange(false)
            onDeleted()
        } catch (caught: unknown) {
            setFormError(
                caught instanceof ApiError
                    ? caught.message
                    : 'Gagal menghapus aset. Coba lagi ya.'
            )
            setIsDeleting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]" data-testid="asset-delete-dialog">
                <DialogHeader>
                    <DialogTitle>Hapus aset?</DialogTitle>
                    <DialogDescription>
                        Aset {asset.name} ({asset.asset_code}) beserta riwayat mutasinya akan
                        dihapus permanen. Tindakan ini tidak bisa dibatalkan.
                    </DialogDescription>
                </DialogHeader>

                {formError ? <FormAlert testId="asset-delete-error">{formError}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        ref={cancelRef}
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void confirmDelete()}
                        disabled={isDeleting}
                        data-testid="asset-delete-confirm"
                    >
                        {isDeleting ? 'Menghapus...' : 'Hapus aset'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
