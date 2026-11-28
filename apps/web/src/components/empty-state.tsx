import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
    title: string
    description?: string
    action?: ReactNode
    className?: ComponentProps<'div'>['className']
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn('flex flex-col items-center justify-center gap-2 px-4 py-12 text-center', className)}>
            <p className="text-base leading-6 font-semibold text-foreground">{title}</p>
            {description ? (
                <p className="max-w-sm text-sm leading-[21px] text-muted-foreground text-pretty">
                    {description}
                </p>
            ) : null}
            {action ? <div className="pt-2">{action}</div> : null}
        </div>
    )
}
