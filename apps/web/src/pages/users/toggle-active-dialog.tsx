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

type ToggleActiveDialogProps = {
    user: User | null
    open: boolean
    isPending: boolean
    error: string | null
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
}

export function ToggleActiveDialog({
    user,
    open,
    isPending,
    error,
    onOpenChange,
    onConfirm,
}: ToggleActiveDialogProps) {
    const isActive = user?.is_active ?? false

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md" data-testid="user-toggle-dialog">
                <DialogHeader>
                    <DialogTitle>
                        {isActive ? 'Nonaktifkan pengguna ini?' : 'Aktifkan kembali pengguna ini?'}
                    </DialogTitle>
                    <DialogDescription>
                        {isActive
                            ? `Akun ${user?.name ?? 'ini'} tidak dapat dipakai masuk sampai diaktifkan kembali.`
                            : `Akun ${user?.name ?? 'ini'} akan dapat masuk kembali ke sistem.`}
                    </DialogDescription>
                </DialogHeader>

                {error ? <FormAlert testId="user-toggle-error">{error}</FormAlert> : null}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isPending}
                        data-testid="user-toggle-cancel"
                    >
                        Batal
                    </Button>
                    <Button
                        variant={isActive ? 'destructive' : 'default'}
                        onClick={onConfirm}
                        disabled={isPending}
                        data-testid="user-toggle-confirm"
                    >
                        {isPending ? 'Memproses...' : isActive ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
