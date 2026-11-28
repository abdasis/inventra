import { HugeiconsIcon } from '@hugeicons/react'
import { Logout01Icon, Moon02Icon, Search01Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import type { Theme } from '@/hooks/use-theme'
import { useAuth } from '@/lib/auth'
import { visibleNavGroups, type NavItem } from '@/lib/navigation'

type PaletteEntry = NavItem

type PaletteGroup = {
    label: string
    items: PaletteEntry[]
}

const isApplePlatform =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
const shortcutLabel = isApplePlatform ? '⌘K' : 'Ctrl K'

type GlobalSearchProps = {
    theme: Theme
    onToggleTheme: () => void
    onLogout: () => void | Promise<void>
}

export function GlobalSearch({ theme, onToggleTheme, onLogout }: GlobalSearchProps) {
    const navigate = useNavigate()
    const { isAdmin } = useAuth()
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const triggerRef = useRef<HTMLButtonElement>(null)

    const groups = useMemo<PaletteGroup[]>(() => {
        const needle = query.trim().toLowerCase()

        return visibleNavGroups(isAdmin)
            .map((group) => ({
                label: group.label,
                items: group.items.filter(
                    (item) =>
                        needle === '' ||
                        item.label.toLowerCase().includes(needle) ||
                        item.path.toLowerCase().includes(needle)
                ),
            }))
            .filter((group) => group.items.length > 0)
    }, [isAdmin, query])

    const firstResult = groups[0]?.items[0]

    const close = useCallback(() => {
        setOpen(false)
        setQuery('')
    }, [])

    const runAction = useCallback(
        (action: () => void | Promise<void>) => {
            close()
            void action()
        },
        [close]
    )

    useEffect(() => {
        const handleShortcut = (event: globalThis.KeyboardEvent) => {
            if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return

            event.preventDefault()
            // Fokus ke trigger dulu supaya Radix mengembalikan fokus ke sana saat dialog ditutup.
            triggerRef.current?.focus()
            setOpen(true)
        }

        window.addEventListener('keydown', handleShortcut)
        return () => window.removeEventListener('keydown', handleShortcut)
    }, [])

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter' || !firstResult) return
        event.preventDefault()
        close()
        navigate(firstResult.path)
    }

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                aria-label="Cari cepat halaman atau aksi"
                aria-keyshortcuts={isApplePlatform ? 'Meta+K' : 'Control+K'}
                onClick={() => setOpen(true)}
                className="group/quick-search flex h-[30px] w-full shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-[13px] leading-[19.5px] font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:h-[34px] group-data-[collapsible=icon]:w-[34px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
                <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.6} aria-hidden className="shrink-0" />
                <span className="truncate group-data-[collapsible=icon]:hidden">Cari cepat...</span>
                <Kbd className="ml-auto h-5 shrink-0 rounded border border-border bg-background px-1.5 text-[11px] font-normal group-data-[collapsible=icon]:hidden">
                    {shortcutLabel}
                </Kbd>
            </button>

            <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
                <DialogContent
                    showCloseButton={false}
                    className="top-16 gap-0 overflow-hidden p-0 sm:max-w-[574px]"
                >
                    <DialogTitle className="sr-only">Pencarian cepat</DialogTitle>
                    <DialogDescription className="sr-only">
                        Cari halaman atau jalankan aksi.
                    </DialogDescription>

                    <div className="relative border-b border-border">
                        <HugeiconsIcon
                            icon={Search01Icon}
                            size={16}
                            strokeWidth={1.8}
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            autoFocus
                            type="search"
                            aria-label="Cari halaman atau aksi"
                            placeholder="Cari halaman atau aksi..."
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            className="h-10 rounded-none border-0 bg-transparent pr-3 pl-9 shadow-none focus-visible:outline-none"
                        />
                    </div>

                    <div className="max-h-[360px] overflow-y-auto p-1">
                        {groups.length === 0 ? (
                            <div className="px-3 py-6 text-[13px] text-muted-foreground">
                                Tidak ada hasil untuk "{query}".
                                <span className="mt-1 block text-xs">
                                    Coba kata kunci lain atau telusuri lewat sidebar.
                                </span>
                            </div>
                        ) : (
                            groups.map((group) => (
                                <div key={group.label} className="py-1">
                                    <p className="px-2 py-1 text-[12px] leading-4 font-medium text-muted-foreground">
                                        {group.label}
                                    </p>
                                    {group.items.map((item) => (
                                        <button
                                            key={item.path}
                                            type="button"
                                            onClick={() => {
                                                close()
                                                navigate(item.path)
                                            }}
                                            className="flex h-[34px] w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                                        >
                                            <HugeiconsIcon
                                                icon={item.icon}
                                                size={16}
                                                strokeWidth={1.6}
                                                aria-hidden
                                                className="shrink-0 text-muted-foreground"
                                            />
                                            <span className="truncate">{item.label}</span>
                                        </button>
                                    ))}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="border-t border-border p-1">
                        <p className="px-2 py-1 text-[12px] leading-4 font-medium text-muted-foreground">
                            Aksi
                        </p>
                        <button
                            type="button"
                            onClick={() => runAction(onToggleTheme)}
                            className="flex h-[34px] w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                        >
                            <HugeiconsIcon
                                icon={theme === 'dark' ? Sun03Icon : Moon02Icon}
                                size={16}
                                strokeWidth={1.6}
                                aria-hidden
                                className="shrink-0 text-muted-foreground"
                            />
                            <span>Ganti tema</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => runAction(onLogout)}
                            className="flex h-[34px] w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors duration-150 ease-[cubic-bezier(0,0,0.2,1)] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
                        >
                            <HugeiconsIcon
                                icon={Logout01Icon}
                                size={16}
                                strokeWidth={1.6}
                                aria-hidden
                                className="shrink-0 text-muted-foreground"
                            />
                            <span>Keluar</span>
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
