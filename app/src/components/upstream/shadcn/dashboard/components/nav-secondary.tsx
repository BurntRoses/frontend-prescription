import type { ComponentPropsWithoutRef } from 'react'
import type { Icon } from '@tabler/icons-react'
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../../ui/sidebar'
import { useDashboard } from '../dashboard-context'
export function NavSecondary({ items, ...props }: { items: { title: string; url: string; icon: Icon }[] } & ComponentPropsWithoutRef<typeof SidebarGroup>) {
 const { navigate } = useDashboard()
 return <SidebarGroup {...props}><SidebarGroupContent><SidebarMenu>{items.map(item => <SidebarMenuItem key={item.title}><SidebarMenuButton onClick={() => navigate(item.url)}><item.icon /><span>{item.title}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroupContent></SidebarGroup>
}
