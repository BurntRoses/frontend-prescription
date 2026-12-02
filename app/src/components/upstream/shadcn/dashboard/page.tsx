import { useState, type CSSProperties } from 'react'
import { Toaster } from 'sonner'
import { AppSidebar } from './components/app-sidebar'
import { ChartAreaInteractive } from './components/chart-area-interactive'
import { DataTable } from './components/data-table'
import { SectionCards } from './components/section-cards'
import { SiteHeader } from './components/site-header'
import { DashboardProvider, useDashboard } from './dashboard-context'
import { WorkspacePanels } from './components/workspace-panels'
import { SidebarInset, SidebarProvider } from '../ui/sidebar'
import { usePreset } from '../../../presets/PresetPrimitives'

function DashboardPage() {
 const { state } = useDashboard()
 const { recipe } = usePreset()
 const [scope, setScope] = useState<HTMLDivElement | null>(null)
 const reduced = recipe.motion.reducedMotion || recipe.foundations.accessibility === 'strict'
 return <div ref={setScope} className="upstream-shadcn dashboard-01" data-reduced={reduced} data-density={state.density}>
  <SidebarProvider style={{ '--sidebar-width': 'calc(var(--spacing) * 72)', '--header-height': 'calc(var(--spacing) * 12)' } as CSSProperties}>
   <AppSidebar variant="inset" />
   <SidebarInset>
    <SiteHeader />
    <div className="flex flex-1 flex-col"><div className="@container/main flex flex-1 flex-col gap-2"><div data-prescription-group id="shadcn-dashboard-overview" className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
     <SectionCards />
     <div id="shadcn-dashboard-chart" className="px-4 lg:px-6"><ChartAreaInteractive /></div>
     <DataTable />
    </div></div></div>
   </SidebarInset>
  </SidebarProvider>
  <WorkspacePanels />
  {scope && <Toaster position="bottom-right" richColors closeButton toastOptions={{ className: 'upstream-dashboard-toast' }} />}
 </div>
}
export default function DashboardPreset() { return <DashboardProvider><DashboardPage /></DashboardProvider> }
