import type { ComponentProps } from 'react'
import { IconChartBar, IconDashboard, IconDatabase, IconFolder, IconHelp, IconInnerShadowTop, IconListDetails, IconReport, IconSearch, IconSettings, IconStar, IconUsers } from '@tabler/icons-react'
import { NavDocuments } from './nav-documents'
import { NavMain } from './nav-main'
import { NavSecondary } from './nav-secondary'
import { NavUser } from './nav-user'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../../ui/sidebar'
import { useDashboard } from '../dashboard-context'
const data = {
 navMain: [{ title: '工作概览', url: 'overview', icon: IconDashboard }, { title: '审阅进度', url: 'progress', icon: IconListDetails }, { title: '访问分析', url: 'analytics', icon: IconChartBar }, { title: '项目文档', url: 'documents', icon: IconFolder }, { title: '团队成员', url: 'team', icon: IconUsers }],
 navSecondary: [{ title: '工作区设置', url: 'settings', icon: IconSettings }, { title: '使用帮助', url: 'help', icon: IconHelp }, { title: '搜索文档', url: 'search', icon: IconSearch }],
 documents: [{ name: '文档库', url: 'documents', icon: IconDatabase }, { name: '完成记录', url: 'progress', icon: IconReport }, { name: '收藏文档', url: 'favorites', icon: IconStar }],
}
export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
 const { state, navigate } = useDashboard()
 return <Sidebar collapsible="offcanvas" {...props}>
  <SidebarHeader><SidebarMenu><SidebarMenuItem><SidebarMenuButton className="data-[slot=sidebar-menu-button]:p-1.5!" onClick={() => navigate('overview')}><IconInnerShadowTop className="size-5!" /><span className="text-base font-semibold">清和工作室</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarHeader>
  <SidebarContent><NavMain items={data.navMain} /><NavDocuments items={data.documents} /><NavSecondary items={data.navSecondary} className="mt-auto" /></SidebarContent>
  <SidebarFooter><NavUser user={{ name: state.name, email: state.email, avatar: '' }} /></SidebarFooter>
 </Sidebar>
}
