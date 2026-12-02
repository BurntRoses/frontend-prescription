import { IconDownload, IconSearch } from '@tabler/icons-react'
import { Button } from '../../ui/button'
import { Separator } from '../../ui/separator'
import { SidebarTrigger } from '../../ui/sidebar'
import { useDashboard } from '../dashboard-context'
export function SiteHeader() {
 const { exportRecords, focusSearch } = useDashboard()
 return <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)"><div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6"><SidebarTrigger className="-ml-1" /><Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" /><h1 className="text-base font-medium">文档工作台</h1><div className="ml-auto flex items-center gap-2"><Button variant="ghost" size="sm" onClick={focusSearch}><IconSearch /><span className="hidden sm:inline">搜索</span></Button><Button variant="ghost" size="sm" onClick={() => exportRecords()}><IconDownload /><span className="hidden sm:inline">导出记录</span></Button></div></div></header>
}
