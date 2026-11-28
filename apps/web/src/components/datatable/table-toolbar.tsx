import { HugeiconsIcon } from '@hugeicons/react'
import { Loading03Icon, Search01Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

import type { DataTableSearch } from '@/components/datatable/types'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type TableToolbarProps = {
    search?: DataTableSearch | false
    toolbar?: ReactNode
    isRefreshing: boolean
}

export function TableToolbar({ search, toolbar, isRefreshing }: TableToolbarProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
                !search && 'sm:justify-end'
            )}
        >
            {search ? (
                <div className="relative w-full sm:max-w-sm">
                    <HugeiconsIcon
                        icon={Search01Icon}
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        type="search"
                        aria-label={search.label ?? 'Cari data'}
                        placeholder={search.placeholder ?? 'Cari data'}
                        value={search.value}
                        onChange={(event) => search.onChange(event.target.value)}
                        className="pl-9"
                    />
                </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
                {toolbar}
                {isRefreshing ? (
                    <span
                        role="status"
                        className="inline-flex items-center gap-1.5 text-[13px] leading-[19.5px] text-muted-foreground"
                    >
                        <HugeiconsIcon
                            icon={Loading03Icon}
                            size={14}
                            aria-hidden
                            className="animate-spin motion-reduce:animate-none"
                        />
                        Memuat
                    </span>
                ) : null}
            </div>
        </div>
    )
}
