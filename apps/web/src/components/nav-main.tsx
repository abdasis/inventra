import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'

export type NavMainItem = {
    title: string
    url: string
    icon?: ReactNode
    isActive?: boolean
    items?: {
        title: string
        url: string
        isActive?: boolean
    }[]
}

// Cloudflare density: 34px rows on desktop, 44px touch target on mobile.
const navItemClass =
    'h-[34px] max-md:h-11 data-active:hover:bg-recessed group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-[34px]'
const labelClass = 'group-data-[collapsible=icon]:hidden'

function NavGroup({ item }: { item: NavMainItem }) {
    const children = item.items ?? []
    const hasActiveChild = children.some((child) => child.isActive)
    const [open, setOpen] = useState(item.isActive === true || hasActiveChild)

    // Rute aktif membuka grupnya sendiri tanpa menutup grup lain.
    useEffect(() => {
        if (hasActiveChild) setOpen(true)
    }, [hasActiveChild])

    return (
        <Collapsible open={open} onOpenChange={setOpen} asChild className="group/collapsible">
            <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        tooltip={item.title}
                        isActive={item.isActive || hasActiveChild}
                        className={navItemClass}
                    >
                        {item.icon}
                        <span className={labelClass}>{item.title}</span>
                        <HugeiconsIcon
                            icon={ArrowRight01Icon}
                            size={16}
                            strokeWidth={1.6}
                            className="ml-auto text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0,0,0.2,1)] group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden motion-reduce:transition-none"
                        />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub>
                        {children.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.url}>
                                <SidebarMenuSubButton
                                    asChild
                                    isActive={subItem.isActive}
                                    className="h-[34px] max-md:h-11 text-[13px]"
                                >
                                    <Link
                                        to={subItem.url}
                                        aria-current={subItem.isActive ? 'page' : undefined}
                                    >
                                        <span>{subItem.title}</span>
                                    </Link>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                        ))}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    )
}

export type NavMainGroup = {
    label: string
    items: NavMainItem[]
}

function NavGroupItems({ items }: { items: NavMainItem[] }) {
    return (
        <>
            {items.map((item) =>
                item.items && item.items.length > 0 ? (
                    <NavGroup key={item.url} item={item} />
                ) : (
                    <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                            asChild
                            tooltip={item.title}
                            isActive={item.isActive}
                            className={navItemClass}
                        >
                            <Link to={item.url} aria-current={item.isActive ? 'page' : undefined}>
                                {item.icon}
                                <span className={labelClass}>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                )
            )}
        </>
    )
}

export function NavMain({ groups }: { groups: NavMainGroup[] }) {
    return (
        <nav aria-label="Navigasi samping" className="flex flex-col">
            {groups.map((group) => (
                <SidebarGroup
                    key={group.label}
                    className="mt-4 px-3 py-0 first:mt-0 group-data-[collapsible=icon]:px-0"
                >
                    <SidebarGroupLabel className="mb-2 h-auto px-3 text-[13px] leading-[19.5px] font-medium text-muted-foreground">
                        {group.label}
                    </SidebarGroupLabel>
                    <SidebarMenu className="gap-0.5">
                        <NavGroupItems items={group.items} />
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </nav>
    )
}
