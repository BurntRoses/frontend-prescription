import { IconCirclePlusFilled, IconMail, type Icon } from '@tabler/icons-react'
import { Button } from '../../ui/button'
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../../ui/sidebar'
import { useDashboard } from '../dashboard-context'
export function NavMain({ items }: { items: { title: string; url: string; icon?: Icon }[] }) {
 const { state, navigate, setEditing, setPanel } = useDashboard()
 return <SidebarGroup><SidebarGroupContent className="flex flex-col gap-2"><SidebarMenu><SidebarMenuItem className="flex items-center gap-2"><SidebarMenuButton tooltip="新建文档" onClick={() => setEditing('new')} className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"><IconCirclePlusFilled /><span>新建文档</span></SidebarMenuButton><Button size="icon" className="size-8 group-data-[collapsible=icon]:opacity-0" variant="outline" onClick={() => setPanel('notifications')}><IconMail /><span className="sr-only">查看待审阅提醒</span></Button></SidebarMenuItem></SidebarMenu><SidebarMenu>{items.map(item => <SidebarMenuItem key={item.title}><SidebarMenuButton tooltip={item.title} onClick={() => navigate(item.url)} isActive={(item.url === 'progress' && state.view === 'past-performance') || (item.url === 'documents' && state.view === 'outline')}>{item.icon && <item.icon />}<span>{item.title}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroupContent></SidebarGroup>
}
