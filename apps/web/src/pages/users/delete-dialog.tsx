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
import type { User } from '@/types/api'

type DeleteUserDialogProps = {
    user: User | null
    open: boolean
    isPending: boolean
    error: string | null
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
}

export function DeleteUserDialog({
    user,
    open,
    isPending,
    error,
    onOpenChange,
    onConfirm,
}: DeleteUserDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md" data-testid="user-delete-dialog">
                <DialogHeader>
                    <DialogTitle>Hapus pengguna ini?</DialogTitle>
                    <DialogDescription>
                        Akun {user?.name ?? 'ini'} akan dihapus permanen. Tindakan ini tidak dapat
                        dibatalkan.
                    </DialogDescription>
                </DialogHeader>

                {error ? <FormAlert testId="user-delete-error">{error}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isPending}
                        data-testid="user-delete-cancel"
                    >
                        Batal
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isPending}
                        data-testid="user-delete-confirm"
                    >
                        {isPending ? 'Menghapus...' : 'Ya, hapus'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
