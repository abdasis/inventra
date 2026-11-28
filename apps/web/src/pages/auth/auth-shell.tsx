import { HugeiconsIcon } from '@hugeicons/react'
import { BoxesIcon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

type AuthShellProps = {
    title: string
    description: string
    children: ReactNode
}

export function AuthShell({ title, description, children }: AuthShellProps) {
    return (
        <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
            <div className="w-full max-w-[400px] space-y-6">
                <div className="flex items-center gap-2 px-1">
                    <HugeiconsIcon
                        icon={BoxesIcon}
                        size={24}
                        strokeWidth={1.6}
                        aria-hidden
                        className="text-brand-orange"
                    />
                    <span className="text-sm leading-5 font-semibold tracking-[-0.14px]">
                        Inventra
                    </span>
                </div>

                <div className="rounded-lg bg-card p-6 shadow-xs ring-1 ring-border">
                    <div className="space-y-1">
                        <h1 className="text-2xl leading-[30px] font-semibold tracking-[-0.16px]">
                            {title}
                        </h1>
                        <p className="text-sm leading-[21px] text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    {children}
                </div>
            </div>
        </main>
    )
}
