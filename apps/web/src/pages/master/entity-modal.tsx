import type { ReactNode } from 'react'

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

type EntityModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    testId: string
    children: ReactNode
}

/** Bingkai modal CRUD master; isi form dan footer disediakan pemanggil. */
export function EntityModal({
    open,
    onOpenChange,
    title,
    description,
    testId,
    children,
}: EntityModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[560px]" data-testid={testId}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {children}
            </DialogContent>
        </Dialog>
    )
}
