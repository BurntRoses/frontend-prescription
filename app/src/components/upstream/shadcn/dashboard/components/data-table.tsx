import * as React from 'react'
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type UniqueIdentifier } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { IconArrowsSort, IconChevronDown, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconCircleCheckFilled, IconDotsVertical, IconGripVertical, IconLayoutColumns, IconLoader, IconPlus, IconTrendingUp, IconSearch, IconStar, IconTrash, IconDownload } from '@tabler/icons-react'
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type ColumnFiltersState, type VisibilityState, type Row, type SortingState } from '@tanstack/react-table'
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'
import { useReducedMotion } from 'motion/react'
import { toast } from 'sonner'
import { useIsMobile } from '../../hooks/use-mobile'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '../../ui/chart'
import { Checkbox } from '../../ui/checkbox'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '../../ui/drawer'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../../ui/dropdown-menu'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { Separator } from '../../ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs'
import { recordSchema, useDashboard, type DashboardRecord, type DashboardView } from '../dashboard-context'
import { usePreset } from '../../../../presets/PresetPrimitives'

export const schema = recordSchema
const columnLabels: Record<string, string> = { header: '文档标题', type: '章节类型', status: '状态', target: '目标', limit: '上限', reviewer: '审阅人' }
const types = ['项目封面', '项目目录', '执行摘要', '技术内容', '视觉设计', '交付能力', '重点文档', '项目说明']
const reviewers = ['林静', '陈昱', '周安', '待分配']
const statuses = ['未开始', '进行中', '已完成']
const emptyRecord = (id: number): DashboardRecord => ({ id, header: '', type: '项目说明', status: '未开始', target: '0', limit: '0', reviewer: '待分配' })

const DragRowContext = React.createContext<Pick<ReturnType<typeof useSortable>, 'attributes' | 'listeners' | 'setActivatorNodeRef'> | null>(null)
function DragHandle() {
 const { attributes, listeners, setActivatorNodeRef } = React.useContext(DragRowContext)!
 return <Button ref={setActivatorNodeRef} {...attributes} {...listeners} variant="ghost" size="icon" className="size-7 touch-none text-muted-foreground hover:bg-transparent"><IconGripVertical className="size-3 text-muted-foreground" /><span className="sr-only">拖拽调整顺序；空格拾起，方向键移动</span></Button>
}
function InlineNumber({ item, field }: { item: DashboardRecord; field: 'target' | 'limit' }) {
 const { saveRecord } = useDashboard()
 const [value, setValue] = React.useState(item[field])
 const [error, setError] = React.useState(false)
 React.useEffect(() => setValue(item[field]), [item, field])
 const save = () => { if (value === item[field]) return; if (!/^\d+$/.test(value)) { setError(true); return } setError(false); saveRecord({ ...item, [field]: value }) }
 return <form onSubmit={event => { event.preventDefault(); save() }}><Label htmlFor={`${item.id}-${field}`} className="sr-only">{item.header}的{columnLabels[field]}</Label><Input className="h-8 w-16 border-transparent bg-transparent text-right shadow-none hover:bg-input/30 focus-visible:border focus-visible:bg-background dark:bg-transparent dark:hover:bg-input/30 dark:focus-visible:bg-input/30" aria-invalid={error} inputMode="numeric" value={value} id={`${item.id}-${field}`} onChange={event => { setValue(event.target.value); setError(false) }} onBlur={save} onKeyDown={event => { if (event.key === 'Escape') { setValue(item[field]); setError(false) } }} />{error && <span className="text-sm text-destructive">请输入整数</span>}</form>
}
function ReviewerCell({ item }: { item: DashboardRecord }) {
 const { saveRecord } = useDashboard()
 return <><Label htmlFor={`${item.id}-reviewer`} className="sr-only">{item.header}的审阅人</Label><Select value={item.reviewer} onValueChange={reviewer => saveRecord({ ...item, reviewer })}><SelectTrigger className="w-32 border-transparent bg-transparent shadow-none **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate" size="sm" id={`${item.id}-reviewer`}><SelectValue placeholder="分配审阅人" /></SelectTrigger><SelectContent align="end">{reviewers.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></>
}
function RowActions({ item }: { item: DashboardRecord }) {
 const { state, setState, setEditing, removeRecords } = useDashboard()
 const favorite = state.favorites.includes(item.id)
 const duplicate = () => { const id = Math.max(0, ...state.records.map(record => record.id)) + 1; setState(previous => ({ ...previous, records: [{ ...item, id, header: `${item.header}（副本）` }, ...previous.records] })); toast.success('已创建副本'); setEditing(id) }
 return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="flex size-8 text-muted-foreground data-[state=open]:bg-muted" size="icon"><IconDotsVertical /><span className="sr-only">{item.header}操作</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-36"><DropdownMenuItem onSelect={() => setEditing(item.id)}>编辑记录</DropdownMenuItem><DropdownMenuItem onSelect={duplicate}>创建副本</DropdownMenuItem><DropdownMenuItem onSelect={() => setState(previous => ({ ...previous, favorites: favorite ? previous.favorites.filter(id => id !== item.id) : [...previous.favorites, item.id] }))}>{favorite ? '取消收藏' : '收藏文档'}</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" onSelect={() => removeRecords([item.id])}>删除记录</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
}
const columns: ColumnDef<DashboardRecord>[] = [
 { id: 'drag', header: () => null, cell: () => <DragHandle />, enableSorting: false, enableHiding: false },
 { id: 'select', header: ({ table }) => <div className="flex items-center justify-center"><Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')} onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)} aria-label="选择当前页全部记录" /></div>, cell: ({ row }) => <div className="flex items-center justify-center"><Checkbox checked={row.getIsSelected()} onCheckedChange={value => row.toggleSelected(!!value)} aria-label={`选择${row.original.header}`} /></div>, enableSorting: false, enableHiding: false },
 { accessorKey: 'header', header: '文档标题', cell: ({ row }) => <TableCellViewer item={row.original} />, enableHiding: false },
 { accessorKey: 'type', header: '章节类型', cell: ({ row }) => <div className="w-28"><Badge variant="outline" className="px-1.5 text-muted-foreground">{row.original.type}</Badge></div> },
 { accessorKey: 'status', header: '状态', cell: ({ row }) => <Badge variant="outline" className="px-1.5 text-muted-foreground">{row.original.status === '已完成' ? <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" /> : <IconLoader />}{row.original.status}</Badge> },
 { accessorKey: 'target', header: '目标', sortingFn: (a, b) => Number(a.original.target) - Number(b.original.target), cell: ({ row }) => <InlineNumber item={row.original} field="target" /> },
 { accessorKey: 'limit', header: '上限', sortingFn: (a, b) => Number(a.original.limit) - Number(b.original.limit), cell: ({ row }) => <InlineNumber item={row.original} field="limit" /> },
 { accessorKey: 'reviewer', header: '审阅人', cell: ({ row }) => <ReviewerCell item={row.original} /> },
 { id: 'actions', header: () => null, cell: ({ row }) => <RowActions item={row.original} />, enableHiding: false, enableSorting: false },
]
function DraggableRow({ row, reduced }: { row: Row<DashboardRecord>; reduced: boolean }) {
 const { state } = useDashboard()
 const { transform, transition, setNodeRef, isDragging, attributes, listeners, setActivatorNodeRef } = useSortable({ id: row.original.id })
 return <DragRowContext.Provider value={{ attributes, listeners, setActivatorNodeRef }}><TableRow data-state={row.getIsSelected() && 'selected'} data-dragging={isDragging} ref={setNodeRef} className={`relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 ${state.density === 'compact' ? '**:data-[slot=table-cell]:py-1' : '**:data-[slot=table-cell]:py-3'}`} style={{ transform: CSS.Transform.toString(transform), transition: reduced ? undefined : transition }}>{row.getVisibleCells().map(cell => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow></DragRowContext.Provider>
}

export function DataTable() {
 const { state, setState, setEditing, removeRecords, exportRecords, searchRef } = useDashboard()
 const { recipe } = usePreset()
 const systemReduced = useReducedMotion()
 const reduced = !!systemReduced || recipe.motion.reducedMotion || recipe.foundations.accessibility === 'strict'
 const [rowSelection, setRowSelection] = React.useState({})
 const [tableState, setTableState] = React.useState<{ visibility: VisibilityState; filters: ColumnFiltersState; sorting: SortingState; pagination: { pageIndex: number; pageSize: number } }>(() => { try { return { visibility: {}, filters: [], sorting: [], pagination: { pageIndex: 0, pageSize: 10 }, ...JSON.parse(localStorage.getItem('prescription-dashboard-table') || '{}') } } catch { return { visibility: {}, filters: [], sorting: [], pagination: { pageIndex: 0, pageSize: 10 } } } })
 React.useEffect(() => { localStorage.setItem('prescription-dashboard-table', JSON.stringify(tableState)) }, [tableState])
 const data = React.useMemo(() => state.records.filter(record => state.view === 'past-performance' ? record.status === '已完成' : state.view === 'key-personnel' ? record.reviewer === '待分配' : state.view === 'focus-documents' ? state.favorites.includes(record.id) : true), [state.records, state.view, state.favorites])
 const sortableId = React.useId()
 const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 5 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
 const dataIds = React.useMemo<UniqueIdentifier[]>(() => data.map(({ id }) => id), [data])
 const table = useReactTable({
  data, columns, autoResetPageIndex: false, state: { sorting: tableState.sorting, columnVisibility: tableState.visibility, rowSelection, columnFilters: tableState.filters, pagination: tableState.pagination, globalFilter: state.query },
  getRowId: row => row.id.toString(), enableRowSelection: true, onRowSelectionChange: setRowSelection,
  onSortingChange: updater => setTableState(previous => ({ ...previous, sorting: typeof updater === 'function' ? updater(previous.sorting) : updater, pagination: { ...previous.pagination, pageIndex: 0 } })),
  onColumnFiltersChange: updater => setTableState(previous => ({ ...previous, filters: typeof updater === 'function' ? updater(previous.filters) : updater, pagination: { ...previous.pagination, pageIndex: 0 } })),
  onColumnVisibilityChange: updater => setTableState(previous => ({ ...previous, visibility: typeof updater === 'function' ? updater(previous.visibility) : updater })),
  onPaginationChange: updater => setTableState(previous => ({ ...previous, pagination: typeof updater === 'function' ? updater(previous.pagination) : updater })),
  onGlobalFilterChange: value => setState(previous => ({ ...previous, query: value })), globalFilterFn: (row, _, value) => Object.values(row.original).some(item => String(item).toLocaleLowerCase().includes(String(value).toLocaleLowerCase())),
  getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(), getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(),
 })
 React.useEffect(() => { table.setPageIndex(0); setRowSelection({}) }, [state.view, state.query])
 React.useEffect(() => { const last = Math.max(0, table.getPageCount() - 1); if (tableState.pagination.pageIndex > last) table.setPageIndex(last) }, [data.length, tableState.pagination.pageIndex, tableState.pagination.pageSize, table])
 function handleDragEnd(event: DragEndEvent) {
  const { active, over } = event
  if (active && over && active.id !== over.id) {
   setState(previous => { const oldIndex = previous.records.findIndex(record => record.id === active.id); const newIndex = previous.records.findIndex(record => record.id === over.id); if (oldIndex < 0 || newIndex < 0) return previous; return { ...previous, records: arrayMove(previous.records, oldIndex, newIndex) } })
   if (tableState.sorting.length) { setTableState(previous => ({ ...previous, sorting: [] })); toast.success('已保存手动顺序，排序已重置') }
  }
 }
 const views: { value: DashboardView; label: string; count?: number }[] = [{ value: 'outline', label: '全部文档' }, { value: 'past-performance', label: '已完成', count: state.records.filter(item => item.status === '已完成').length }, { value: 'key-personnel', label: '待分配', count: state.records.filter(item => item.reviewer === '待分配').length }, { value: 'focus-documents', label: '收藏文档', count: state.favorites.length }]
 const selected = table.getFilteredSelectedRowModel().rows.map(row => row.original)
 return <Tabs id="shadcn-dashboard-table" value={state.view} onValueChange={view => setState(previous => ({ ...previous, view: view as DashboardView }))} className="w-full flex-col justify-start gap-6">
  <div className="flex flex-wrap items-center justify-between gap-3 px-4 lg:px-6">
   <Label htmlFor="view-selector" className="sr-only">文档视图</Label><Select value={state.view} onValueChange={view => setState(previous => ({ ...previous, view: view as DashboardView }))}><SelectTrigger className="flex w-fit @4xl/main:hidden" size="sm" id="view-selector"><SelectValue placeholder="选择视图" /></SelectTrigger><SelectContent>{views.map(view => <SelectItem key={view.value} value={view.value}>{view.label}</SelectItem>)}</SelectContent></Select>
   <TabsList className="hidden **:data-[slot=badge]:min-w-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:px-1 @4xl/main:flex">{views.map(view => <TabsTrigger key={view.value} value={view.value}>{view.label}{view.count !== undefined && <Badge variant="secondary">{view.count}</Badge>}</TabsTrigger>)}</TabsList>
   <div className="flex items-center gap-2"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="sm"><IconLayoutColumns /><span className="hidden lg:inline">自定义列</span><span className="lg:hidden">列设置</span><IconChevronDown /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-44">{table.getAllColumns().filter(column => typeof column.accessorFn !== 'undefined' && column.getCanHide()).map(column => <DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()} onCheckedChange={value => column.toggleVisibility(!!value)}>{columnLabels[column.id] ?? column.id}</DropdownMenuCheckboxItem>)}</DropdownMenuContent></DropdownMenu><Button data-action-role="primary" variant="default" size="sm" onClick={() => setEditing('new')}><IconPlus /><span className="hidden lg:inline">新增文档</span></Button></div>
  </div>
  {views.map(view => <TabsContent key={view.value} value={view.value} className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
   <div className="flex flex-wrap items-center justify-between gap-3"><div className="relative w-full max-w-64"><IconSearch className="absolute top-2.5 left-3 size-4 text-muted-foreground" /><Input ref={searchRef} className="pl-9" aria-label="搜索文档标题、类型或审阅人" placeholder="搜索标题、类型或审阅人" value={state.query} onChange={event => setState(previous => ({ ...previous, query: event.target.value }))} /></div><div className="flex items-center gap-2"><Select value={(table.getColumn('status')?.getFilterValue() as string) || 'all'} onValueChange={value => table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)}><SelectTrigger className="w-32" size="sm" aria-label="筛选文档状态"><SelectValue placeholder="全部状态" /></SelectTrigger><SelectContent><SelectItem value="all">全部状态</SelectItem>{statuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select>{selected.length > 0 && <><Button variant="outline" size="sm" onClick={() => exportRecords(selected)} aria-label="导出选中记录"><IconDownload /></Button><Button variant="outline" size="sm" onClick={() => { removeRecords(selected.map(record => record.id)); setRowSelection({}) }}><IconTrash />删除 {selected.length} 项</Button></>}</div></div>
   <div className="overflow-hidden rounded-lg border"><DndContext collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd} sensors={sensors} id={sortableId} accessibility={{ screenReaderInstructions: { draggable: '按空格拾起记录，使用上下方向键移动，再按空格放下。按 Escape 取消。' } }}><Table><TableHeader className="sticky top-0 z-10 bg-muted">{table.getHeaderGroups().map(headerGroup => <TableRow key={headerGroup.id}>{headerGroup.headers.map(header => <TableHead key={header.id} colSpan={header.colSpan} aria-sort={header.column.getIsSorted() === 'asc' ? 'ascending' : header.column.getIsSorted() === 'desc' ? 'descending' : undefined}>{header.isPlaceholder ? null : header.column.getCanSort() ? <button type="button" className="flex items-center gap-2 whitespace-nowrap" onClick={header.column.getToggleSortingHandler()}>{flexRender(header.column.columnDef.header, header.getContext())}<IconArrowsSort className="size-3.5" /><span className="sr-only">{header.column.getIsSorted() ? '切换排序方向' : '排序'}</span></button> : flexRender(header.column.columnDef.header, header.getContext())}</TableHead>)}</TableRow>)}</TableHeader><TableBody className="**:data-[slot=table-cell]:first:w-8">{table.getRowModel().rows.length ? <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>{table.getRowModel().rows.map(row => <DraggableRow key={row.id} row={row} reduced={reduced} />)}</SortableContext> : <TableRow><TableCell colSpan={table.getVisibleLeafColumns().length} className="h-32 text-center">没有符合条件的文档。<Button variant="link" onClick={() => { setState(previous => ({ ...previous, query: '', view: 'outline' })); table.resetColumnFilters() }}>清除筛选</Button></TableCell></TableRow>}</TableBody></Table></DndContext></div>
   <div className="flex flex-wrap items-center justify-between gap-4 px-1"><div className="flex-1 text-sm text-muted-foreground">已选择 {selected.length} / {table.getFilteredRowModel().rows.length} 条</div><div className="flex items-center gap-5"><div className="hidden items-center gap-2 lg:flex"><Label htmlFor="rows-per-page" className="text-sm font-medium">每页</Label><Select value={`${tableState.pagination.pageSize}`} onValueChange={value => table.setPageSize(Number(value))}><SelectTrigger size="sm" className="w-20" id="rows-per-page"><SelectValue /></SelectTrigger><SelectContent side="top">{[10, 20, 30, 40, 50].map(pageSize => <SelectItem key={pageSize} value={`${pageSize}`}>{pageSize}</SelectItem>)}</SelectContent></Select></div><div className="flex w-fit items-center justify-center whitespace-nowrap text-sm font-medium">第 {tableState.pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())} 页</div><div className="ml-auto flex items-center gap-2 lg:ml-0"><Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}><span className="sr-only">第一页</span><IconChevronsLeft /></Button><Button variant="outline" className="size-8" size="icon" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}><span className="sr-only">上一页</span><IconChevronLeft /></Button><Button variant="outline" className="size-8" size="icon" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}><span className="sr-only">下一页</span><IconChevronRight /></Button><Button variant="outline" className="hidden size-8 lg:flex" size="icon" onClick={() => table.setPageIndex(Math.max(0, table.getPageCount() - 1))} disabled={!table.getCanNextPage()}><span className="sr-only">最后一页</span><IconChevronsRight /></Button></div></div></div>
  </TabsContent>)}
  <RecordDrawer reduced={reduced} />
 </Tabs>
}

const chartData = [{ month: '一月', desktop: 186, mobile: 80 }, { month: '二月', desktop: 305, mobile: 200 }, { month: '三月', desktop: 237, mobile: 120 }, { month: '四月', desktop: 73, mobile: 190 }, { month: '五月', desktop: 209, mobile: 130 }, { month: '六月', desktop: 214, mobile: 140 }]
const chartConfig = { desktop: { label: '桌面端', color: 'var(--primary)' }, mobile: { label: '移动端', color: 'var(--primary)' } } satisfies ChartConfig
function TableCellViewer({ item }: { item: DashboardRecord }) {
 const { state, setEditing } = useDashboard()
 return <Button variant="link" className="w-fit px-0 text-left text-foreground" onClick={() => setEditing(item.id)}>{state.favorites.includes(item.id) && <IconStar className="size-3 fill-current" />}{item.header}</Button>
}
function RecordDrawer({ reduced }: { reduced: boolean }) {
 const { state, setState, editing, setEditing, saveRecord } = useDashboard()
 const isMobile = useIsMobile()
 const key = editing === 'new' ? 'new' : String(editing)
 const source = editing === 'new' ? emptyRecord(Math.max(0, ...state.records.map(record => record.id)) + 1) : state.records.find(record => record.id === editing)
 const item = state.drafts[key] ?? source
 const formId = React.useId()
 const [error, setError] = React.useState('')
 React.useEffect(() => setError(''), [editing])
 const update = (field: keyof DashboardRecord, value: string) => { if (!item) return; setState(previous => ({ ...previous, drafts: { ...previous.drafts, [key]: { ...item, [field]: value } } })); setError('') }
 const submit = (event: React.FormEvent) => { event.preventDefault(); if (!item) return; const result = recordSchema.safeParse(item); if (!result.success) { setError(result.error.issues[0].message); return } if (saveRecord(item)) setEditing(null) }
 return <Drawer direction={isMobile ? 'bottom' : 'right'} open={editing !== null && !!item} onOpenChange={open => { if (!open) setEditing(null) }}><DrawerContent><DrawerHeader className="gap-1"><DrawerTitle>{editing === 'new' ? '新建文档' : source?.header ?? '编辑文档'}</DrawerTitle><DrawerDescription className="sr-only">{editing === 'new' ? '填写标题、审阅人和交付目标。' : '编辑记录，保存后同步更新列表与统计。'}</DrawerDescription></DrawerHeader>{item && <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">{!isMobile && <><ChartContainer config={chartConfig}><AreaChart accessibilityLayer data={chartData} margin={{ left: 0, right: 10 }}><CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} hide /><ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} /><Area isAnimationActive={!reduced} dataKey="mobile" type="natural" fill="var(--color-mobile)" fillOpacity={.6} stroke="var(--color-mobile)" stackId="a" /><Area isAnimationActive={!reduced} dataKey="desktop" type="natural" fill="var(--color-desktop)" fillOpacity={.4} stroke="var(--color-desktop)" stackId="a" /></AreaChart></ChartContainer><Separator /><div className="grid gap-2"><div className="flex gap-2 leading-none font-medium">上半年文档访问概况 <IconTrendingUp className="size-4" /></div></div><Separator /></>}<form id={formId} onSubmit={submit} className="flex flex-col gap-4"><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-header`}>文档标题</Label><Input id={`${formId}-header`} value={item.header} onChange={event => update('header', event.target.value)} autoFocus maxLength={100} /></div><div className="grid grid-cols-2 gap-4"><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-type`}>章节类型</Label><Select value={item.type} onValueChange={value => update('type', value)}><SelectTrigger id={`${formId}-type`} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{types.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent></Select></div><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-status`}>状态</Label><Select value={item.status} onValueChange={value => update('status', value)}><SelectTrigger id={`${formId}-status`} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{statuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select></div></div><div className="grid grid-cols-2 gap-4"><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-target`}>目标</Label><Input id={`${formId}-target`} inputMode="numeric" value={item.target} onChange={event => update('target', event.target.value)} /></div><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-limit`}>上限</Label><Input id={`${formId}-limit`} inputMode="numeric" value={item.limit} onChange={event => update('limit', event.target.value)} /></div></div><div className="flex flex-col gap-3"><Label htmlFor={`${formId}-reviewer`}>审阅人</Label><Select value={item.reviewer} onValueChange={value => update('reviewer', value)}><SelectTrigger id={`${formId}-reviewer`} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{reviewers.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div>{error && <p className="text-sm text-destructive" role="alert">{error}</p>}</form></div>}<DrawerFooter><Button type="submit" form={formId}>保存记录</Button><DrawerClose asChild><Button variant="outline">关闭并保留草稿</Button></DrawerClose></DrawerFooter></DrawerContent></Drawer>
}
