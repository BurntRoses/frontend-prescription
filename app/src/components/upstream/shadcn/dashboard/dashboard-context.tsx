import { createContext, useContext, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'
import { usePreset, usePresetState } from '../../../presets/PresetPrimitives'
import initialData from './data.json'

export const recordSchema = z.object({ id: z.number(), header: z.string().trim().min(2, '标题至少填写 2 个字'), type: z.string().min(1), status: z.string().min(1), target: z.string().regex(/^\d+$/, '目标须为非负整数'), limit: z.string().regex(/^\d+$/, '上限须为非负整数'), reviewer: z.string().min(1) })
export type DashboardRecord = z.infer<typeof recordSchema>
export type DashboardView = 'outline' | 'past-performance' | 'key-personnel' | 'focus-documents'
export type DashboardPanel = 'profile' | 'settings' | 'help' | 'team' | 'notifications' | null
export type WorkspaceState = { records: DashboardRecord[]; favorites: number[]; drafts: Record<string, DashboardRecord>; name: string; email: string; notifications: boolean; hiddenCollections: string[]; view: DashboardView; query: string; chartRange: string; density: string; savedAt: string }
const initialState: WorkspaceState = { records: initialData, favorites: [], drafts: {}, name: '林静', email: 'lin.jing@qinghe.design', notifications: true, hiddenCollections: [], view: 'outline', query: '', chartRange: '90d', density: 'comfortable', savedAt: '' }
type DashboardContextValue = { state: WorkspaceState; setState: Dispatch<SetStateAction<WorkspaceState>>; panel: DashboardPanel; setPanel: Dispatch<SetStateAction<DashboardPanel>>; editing: number | 'new' | null; setEditing: Dispatch<SetStateAction<number | 'new' | null>>; navigate: (target: string) => void; saveRecord: (record: DashboardRecord) => boolean; removeRecords: (ids: number[]) => void; exportRecords: (records?: DashboardRecord[], filename?: string) => void; focusSearch: () => void; searchRef: React.RefObject<HTMLInputElement | null> }
const DashboardContext = createContext<DashboardContextValue | null>(null)
export function useDashboard() { const context = useContext(DashboardContext); if (!context) throw new Error('DashboardProvider is required'); return context }
export function DashboardProvider({ children }: { children: ReactNode }) {
 const { portal } = usePreset()
 const ownerDocument = portal?.ownerDocument ?? document
 const [state, setState] = usePresetState<WorkspaceState>('shadcn-dashboard', initialState)
 const [panel, setPanel] = useState<DashboardPanel>(null)
 const [editing, setEditing] = useState<number | 'new' | null>(null)
 const searchRef = useRef<HTMLInputElement>(null)
 const scroll = (id: string) => requestAnimationFrame(() => ownerDocument.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' }))
 const navigate = (target: string) => {
   if (target === 'team') { setPanel('team'); return }
   if (target === 'settings' || target === 'help' || target === 'notifications' || target === 'profile') { setPanel(target); return }
   if (target === 'search') { focusSearch(); return }
   if (target === 'analytics') { scroll('shadcn-dashboard-chart'); return }
   const view: DashboardView = target === 'progress' ? 'past-performance' : target === 'reviewers' ? 'key-personnel' : target === 'favorites' ? 'focus-documents' : 'outline'
   setState(previous => ({ ...previous, view, query: '' }))
   scroll(target === 'overview' ? 'shadcn-dashboard-overview' : 'shadcn-dashboard-table')
 }
 const focusSearch = () => { scroll('shadcn-dashboard-table'); requestAnimationFrame(() => searchRef.current?.focus()) }
 const saveRecord = (record: DashboardRecord) => {
  const result = recordSchema.safeParse(record)
  if (!result.success) { toast.error(result.error.issues[0].message); return false }
  setState(previous => { const drafts = { ...previous.drafts }; delete drafts[String(record.id)]; delete drafts.new; const exists = previous.records.some(item => item.id === record.id); return { ...previous, records: exists ? previous.records.map(item => item.id === record.id ? result.data : item) : [result.data, ...previous.records], drafts, savedAt: new Date().toISOString() } })
  toast.success('记录已保存'); return true
 }
 const removeRecords = (ids: number[]) => {
  const removed = state.records.flatMap((record, index) => ids.includes(record.id) ? [{ record, index }] : [])
  const removedFavorites = state.favorites.filter(id => ids.includes(id))
  setState(previous => ({ ...previous, records: previous.records.filter(record => !ids.includes(record.id)), favorites: previous.favorites.filter(id => !ids.includes(id)), savedAt: new Date().toISOString() }))
  toast.success(`已删除 ${removed.length} 条记录`, { duration: 9000, action: { label: '撤销', onClick: () => setState(previous => { const records = [...previous.records]; removed.forEach(({ record, index }) => { if (!records.some(item => item.id === record.id)) records.splice(Math.min(index, records.length), 0, record) }); return { ...previous, records, favorites: [...new Set([...previous.favorites, ...removedFavorites])] } }) } })
 }
 const exportRecords = (records = state.records, filename = '清和工作室-文档记录.json') => {
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = ownerDocument.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast.success(`已导出 ${records.length} 条记录`)
 }
 return <DashboardContext.Provider value={{ state, setState, panel, setPanel, editing, setEditing, navigate, saveRecord, removeRecords, exportRecords, focusSearch, searchRef }}>{children}</DashboardContext.Provider>
}
