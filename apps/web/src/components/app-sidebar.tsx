import { HugeiconsIcon } from '@hugeicons/react'
import { SidebarLeftIcon } from '@hugeicons/core-free-icons'
import { useLocation } from 'react-router-dom'

import { GlobalSearch } from '@/components/global-search'
import { NavMain, type NavMainGroup, type NavMainItem } from '@/components/nav-main'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar'
import type { Theme } from '@/hooks/use-theme'
import { useAuth } from '@/lib/auth'
import { isNavItemActive, visibleNavGroups } from '@/lib/navigation'

type AppSidebarProps = {
    theme: Theme
    onToggleTheme: () => void
    onLogout: () => void | Promise<void>
}

export function AppSidebar({ theme, onToggleTheme, onLogout }: AppSidebarProps) {
    const { pathname } = useLocation()
    const { toggleSidebar } = useSidebar()
    const { isAdmin } = useAuth()

    const groups: NavMainGroup[] = visibleNavGroups(isAdmin).map((group) => ({
        label: group.label,
        items: group.items.map<NavMainItem>((item) => ({
            title: item.label,
            url: item.path,
            icon: (
                <HugeiconsIcon icon={item.icon} size={16} strokeWidth={1.6} className="size-4!" />
            ),
            isActive: isNavItemActive(pathname, item.path),
        })),
    }))

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="px-3 pt-2 pb-0 group-data-[collapsible=icon]:px-0">
                <GlobalSearch theme={theme} onToggleTheme={onToggleTheme} onLogout={onLogout} />
            </SidebarHeader>
            <SidebarContent className="py-2">
                <NavMain groups={groups} />
            </SidebarContent>
            <SidebarFooter className="gap-0 border-t border-border p-0">
                <SidebarMenu className="px-3 py-2 group-data-[collapsible=icon]:px-0">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Ciutkan navigasi"
                            aria-label="Ciutkan navigasi"
                            onClick={toggleSidebar}
                            className="w-[34px] justify-center px-0 max-md:hidden group-data-[collapsible=icon]:mx-auto"
                        >
                            <HugeiconsIcon icon={SidebarLeftIcon} size={16} strokeWidth={1.6} />
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
