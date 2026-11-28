import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon } from '@hugeicons/core-free-icons'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ErrorStateProps = {
    title?: string
    description?: string
    onRetry?: () => void
    retryLabel?: string
    className?: string
}

export function ErrorState({
    title = 'Gagal memuat data',
    description = 'Terjadi kendala saat mengambil data. Coba lagi ya.',
    onRetry,
    retryLabel = 'Coba lagi',
    className,
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={cn('flex flex-col items-center justify-center gap-2 px-4 py-12 text-center', className)}
        >
            <HugeiconsIcon icon={AlertCircleIcon} size={22} strokeWidth={1.7} className="text-destructive" />
            <p className="text-base leading-6 font-semibold text-foreground">{title}</p>
            <p className="max-w-sm text-sm leading-[21px] text-muted-foreground text-pretty">{description}</p>
            {onRetry ? (
                <Button variant="outline" size="sm" className="mt-1" onClick={onRetry}>
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    )
}
