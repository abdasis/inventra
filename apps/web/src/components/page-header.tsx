import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { cn } from '@/lib/utils'
import { breadcrumbFor, type BreadcrumbItem } from '@/lib/navigation'

/**
 * Page header: breadcrumb, 30px title, 14px description, actions aligned right.
 * Actions render inline; the old header portal is gone.
 */
export function PageHeader({
    title,
    description,
    actions,
    breadcrumbs,
}: {
    title: string
    description?: string
    actions?: ReactNode
    breadcrumbs?: BreadcrumbItem[]
}) {
    const { pathname } = useLocation()
    const crumbs = breadcrumbs ?? breadcrumbFor(pathname)

    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 space-y-3">
                {pathname !== '/' ? (
                    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center md:hidden">
                        <ol className="flex min-w-0 flex-nowrap items-center gap-1.5 text-[13px] leading-[19.5px] text-muted-foreground">
                            {crumbs.map((crumb, index) => {
                                const isLast = index === crumbs.length - 1

                                return (
                                    <li
                                        key={`${crumb.label}-${crumb.to ?? 'active'}`}
                                        className="flex min-w-0 items-center gap-1.5"
                                    >
                                        {index > 0 ? (
                                            <span aria-hidden className="shrink-0 text-muted-foreground/70">
                                                <HugeiconsIcon
                                                    icon={ArrowRight01Icon}
                                                    size={12}
                                                    strokeWidth={1.8}
                                                />
                                            </span>
                                        ) : null}
                                        {crumb.to && !isLast ? (
                                            <Link
                                                to={crumb.to}
                                                className="shrink-0 rounded-sm transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                            >
                                                {crumb.label}
                                            </Link>
                                        ) : (
                                            <span
                                                aria-current={isLast ? 'page' : undefined}
                                                className={cn(
                                                    'truncate',
                                                    isLast && 'font-medium text-foreground'
                                                )}
                                            >
                                                {crumb.label}
                                            </span>
                                        )}
                                    </li>
                                )
                            })}
                        </ol>
                    </nav>
                ) : null}

                <div className="space-y-1">
                    <h1 className="text-[30px] leading-[36px] font-semibold tracking-[-0.16px] text-balance">
                        {title}
                    </h1>
                    {description ? (
                        <p className="max-w-3xl text-sm leading-[21px] text-muted-foreground text-pretty">
                            {description}
                        </p>
                    ) : null}
                </div>
            </div>

            {actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
            ) : null}
        </div>
    )
}
