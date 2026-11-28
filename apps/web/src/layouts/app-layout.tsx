import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, BoxesIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import type { PropsWithChildren } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { AppSidebar } from '@/components/app-sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useTheme } from '@/hooks/use-theme'
import { useAuth } from '@/lib/auth'
import { initialsOf } from '@/lib/initials'
import { breadcrumbFor } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export function AppLayout({ children }: PropsWithChildren) {
    return (
        <TooltipProvider>
            <SidebarProvider>
                <AppShell>{children}</AppShell>
            </SidebarProvider>
        </TooltipProvider>
    )
}

function AppShell({ children }: PropsWithChildren) {
    const { state } = useSidebar()
    const collapsed = state === 'collapsed'
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const { theme, toggleTheme } = useTheme()
    const { user, logout } = useAuth()
    const crumbs = breadcrumbFor(pathname)

    const handleLogout = async () => {
        await logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className="flex h-full w-full flex-col bg-background">
            <header className="sticky top-0 z-20 flex h-[58px] shrink-0 items-center border-b border-border bg-background">
                <div
                    className={cn(
                        'flex h-full shrink-0 items-center gap-2 border-r border-border px-4 transition-[width] duration-[250ms] ease-[cubic-bezier(0.77,0,0.175,1)] max-md:w-auto max-md:border-r-0',
                        collapsed ? 'w-[57px] justify-center px-0' : 'w-[260px]'
                    )}
                >
                    <SidebarTrigger
                        className="shrink-0 text-muted-foreground md:hidden"
                        aria-label="Buka atau tutup navigasi"
                    />

                    <Link
                        to="/"
                        aria-label="Buka dasbor Inventra"
                        className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                        <HugeiconsIcon
                            icon={BoxesIcon}
                            size={24}
                            strokeWidth={1.6}
                            className="shrink-0 text-brand-orange"
                        />
                        <span
                            className={cn(
                                'truncate text-sm leading-5 font-semibold tracking-[-0.14px]',
                                collapsed && 'hidden'
                            )}
                        >
                            Inventra
                        </span>
                    </Link>
                </div>

                <nav
                    aria-label="Breadcrumb"
                    className="hidden min-w-0 flex-1 items-center px-4 md:flex"
                >
                    <ol className="flex min-w-0 items-center gap-1.5 text-[13px] leading-[19.5px] text-muted-foreground">
                        {crumbs.map((crumb, index) => {
                            const isLast = index === crumbs.length - 1

                            return (
                                <li
                                    key={`${crumb.label}-${crumb.to ?? 'active'}`}
                                    className="flex min-w-0 items-center gap-1.5"
                                >
                                    {index > 0 ? (
                                        <span
                                            aria-hidden
                                            className="shrink-0 text-muted-foreground/70"
                                        >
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

                <div className="ml-auto flex shrink-0 items-center gap-1 pr-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label={
                            theme === 'dark' ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'
                        }
                    >
                        <HugeiconsIcon
                            icon={theme === 'dark' ? Sun03Icon : Moon02Icon}
                            size={16}
                            strokeWidth={1.6}
                        />
                    </Button>

                    {user ? (
                        <span className="flex items-center" title={user.name}>
                            <Avatar className="size-7 rounded-md">
                                <AvatarFallback className="rounded-md text-[11px] font-medium">
                                    {initialsOf(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <span className="sr-only">{user.name}</span>
                        </span>
                    ) : null}
                </div>
            </header>

            <div className="flex min-h-0 flex-1">
                <AppSidebar
                    theme={theme}
                    onToggleTheme={toggleTheme}
                    onLogout={handleLogout}
                />

                <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
                    <div className="mx-auto w-full max-w-[1320px] px-4 py-6 md:px-8 md:py-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
