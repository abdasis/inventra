import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
    'h-5 gap-1 rounded-full border px-2 py-0.5 text-xs leading-4 font-medium tracking-[-0.14px] transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! inline-flex items-center justify-center w-fit whitespace-nowrap shrink-0 [&>svg]:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive overflow-hidden group/badge',
    {
        variants: {
            variant: {
                default: 'border-border bg-card text-foreground',
                neutral: 'border-border bg-muted text-muted-foreground',
                secondary: 'border-border bg-muted text-foreground',
                blue: 'border-info/25 bg-info/10 text-info',
                success: 'border-success/25 bg-success/10 text-success',
                green: 'border-success/25 bg-success/10 text-success',
                warning: 'border-warning/25 bg-warning/10 text-warning',
                orange: 'border-brand-orange/25 bg-brand-orange/10 text-[#b45309] dark:text-[#ffac00]',
                destructive: 'border-destructive/25 bg-destructive/10 text-destructive',
                red: 'border-destructive/25 bg-destructive/10 text-destructive',
                outline: 'border-border bg-transparent text-foreground',
                ghost: 'border-transparent bg-transparent text-muted-foreground hover:bg-muted',
                link: 'border-transparent bg-transparent p-0 text-link underline-offset-4 hover:underline',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
)

function Badge({
    className,
    variant = 'default',
    asChild = false,
    ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : 'span'

    return (
        <Comp
            data-slot="badge"
            data-variant={variant}
            className={cn(badgeVariants({ variant }), className)}
            {...props}
        />
    )
}

export { Badge, badgeVariants }
