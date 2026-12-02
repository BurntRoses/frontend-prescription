import { createContext, useContext, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { X } from "./task-icons"
import { z } from "zod"

import { usePreset } from "../../../presets/PresetPrimitives"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { labels, priorities, statuses } from "./data/data"
import { taskSchema, type Task } from "./data/schema"
import seedTasks from "./data/tasks.json"

const STORAGE_KEY = "prescription-shadcn-tasks-v1"
const profileSchema = z.object({ name: z.string().trim().min(1).max(40), role: z.string().trim().min(1).max(60) })
const storedSchema = z.object({
  tasks: z.array(taskSchema),
  favorites: z.array(z.string()),
  profile: profileSchema,
})
type StoredState = z.infer<typeof storedSchema>
type TaskDraft = Omit<Task, "id">
type Editor = { kind: "new" } | { kind: "edit"; task: Task } | null
type TaskActions = StoredState & {
  favoritesOnly: boolean
  setFavoritesOnly: (value: boolean) => void
  notice: string
  storageError: string
  editor: Editor
  setEditor: (editor: Editor) => void
  deleting: Task[]
  setDeleting: (tasks: Task[]) => void
  profileOpen: boolean
  setProfileOpen: (value: boolean) => void
  saveTask: (draft: TaskDraft) => boolean
  copyTask: (task: Task) => void
  toggleFavorite: (task: Task) => void
  changeLabel: (task: Task, label: string) => void
  deleteTasks: () => boolean
  saveProfile: (name: string, role: string) => boolean
  exportTasks: () => void
  replaceTasks: (value:unknown) => boolean
}
const TaskActionsContext = createContext<TaskActions | null>(null)

function loadState(): StoredState {
  const initial: StoredState = {
    tasks: z.array(taskSchema).parse(seedTasks),
    favorites: [],
    profile: { name: "林澈", role: "产品与研发" },
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initial
    const result = storedSchema.safeParse(JSON.parse(saved))
    return result.success ? result.data : initial
  } catch { return initial }
}

function nextTaskId(tasks: Task[]) {
  const maximum = Math.max(0, ...tasks.map((task) => Number(task.id.replace(/\D/g, "")) || 0))
  return "TASK-" + String(maximum + 1).padStart(4, "0")
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredState>(loadState)
  const current = useRef(state)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [notice, setNotice] = useState("")
  const [storageError, setStorageError] = useState("")
  const [editor, setEditor] = useState<Editor>(null)
  const [deleting, setDeleting] = useState<Task[]>([])
  const [profileOpen, setProfileOpen] = useState(false)

  function commit(next: StoredState, message: string) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      current.current = next
      setState(next)
      setStorageError("")
      setNotice(message)
      return true
    } catch {
      setStorageError("浏览器未能保存修改，请允许本地存储后重试。")
      return false
    }
  }

  function saveTask(draft: TaskDraft) {
    const latest = current.current
    if (!draft.title.trim()) return false
    const id = editor?.kind === "edit" ? editor.task.id : nextTaskId(latest.tasks)
    const task = taskSchema.parse({ ...draft, title: draft.title.trim(), id })
    const next = {
      ...latest,
      tasks: editor?.kind === "edit"
        ? latest.tasks.map((item) => item.id === id ? task : item)
        : [task, ...latest.tasks],
    }
    const saved = commit(next, editor?.kind === "edit" ? "已保存任务 " + id : "已新增任务 " + id)
    if (saved) { setEditor(null); setFavoritesOnly(false) }
    return saved
  }

  function copyTask(task: Task) {
    const latest = current.current
    const copy = { ...task, id: nextTaskId(latest.tasks), title: task.title + "（副本）" }
    if (commit({ ...latest, tasks: [copy, ...latest.tasks] }, "已复制任务 " + copy.id)) setFavoritesOnly(false)
  }

  function toggleFavorite(task: Task) {
    const latest = current.current
    const favorite = latest.favorites.includes(task.id)
    commit({ ...latest, favorites: favorite ? latest.favorites.filter((id) => id !== task.id) : [...latest.favorites, task.id] }, favorite ? "已取消收藏 " + task.id : "已收藏任务 " + task.id)
  }

  function changeLabel(task: Task, label: string) {
    if (!labels.some((item) => item.value === label)) return
    const latest = current.current
    commit({ ...latest, tasks: latest.tasks.map((item) => item.id === task.id ? { ...item, label } : item) }, "已更新 " + task.id + " 的标签")
  }

  function deleteTasks() {
    const latest = current.current
    const ids = new Set(deleting.map((task) => task.id))
    const saved = commit({
      ...latest,
      tasks: latest.tasks.filter((task) => !ids.has(task.id)),
      favorites: latest.favorites.filter((id) => !ids.has(id)),
    }, "已删除 " + ids.size + " 项任务")
    if (saved) setDeleting([])
    return saved
  }

  function saveProfile(name: string, role: string) {
    const parsed = profileSchema.safeParse({ name, role })
    if (!parsed.success) return false
    const saved = commit({ ...current.current, profile: parsed.data }, "已保存成员资料")
    if (saved) setProfileOpen(false)
    return saved
  }

  function exportTasks() {
    let url: string | undefined
    try {
      const contents = JSON.stringify(current.current.tasks, null, 2)
      url = URL.createObjectURL(new Blob([contents], { type: "application/json;charset=utf-8" }))
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = "团队任务.json"
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      const downloadUrl = url
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      setNotice("已生成任务文件")
      setStorageError("")
    } catch {
      if (url) URL.revokeObjectURL(url)
      setStorageError("未能生成任务文件，请重试。")
    }
  }

  function replaceTasks(value:unknown){
    const result=z.array(taskSchema).safeParse(value);
    if(!result.success||new Set(result.data.map(task=>task.id)).size!==result.data.length||result.data.some(task=>!task.id.trim()||!task.title.trim()||!statuses.some(item=>item.value===task.status)||!labels.some(item=>item.value===task.label)||!priorities.some(item=>item.value===task.priority))){setStorageError('检查任务编号、名称、状态、标签和优先级');return false;}
    const ids=new Set(result.data.map(task=>task.id));
    return commit({...current.current,tasks:result.data,favorites:current.current.favorites.filter(id=>ids.has(id))},'已应用任务配置');
  }
  const value = { ...state, favoritesOnly, setFavoritesOnly, notice, storageError, editor, setEditor, deleting, setDeleting, profileOpen, setProfileOpen, saveTask, copyTask, toggleFavorite, changeLabel, deleteTasks, saveProfile, exportTasks, replaceTasks }
  return <TaskActionsContext.Provider value={value}>{children}</TaskActionsContext.Provider>
}

export function useTaskActions() {
  const value = useContext(TaskActionsContext)
  if (!value) throw new Error("Task actions require TasksProvider")
  return value
}

// This form uses the same shadcn controls as the source page. Dialog behavior is
// Radix, with its portal explicitly attached to the preset's interaction scope.
function TaskModal({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (value: boolean) => void; title: string; description?: string; children: ReactNode }) {
  const { portal } = usePreset()
  const previousFocus = useRef<HTMLElement | null>(null)
  const descriptionId = useId()
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal container={portal ?? undefined}>
      <Dialog.Overlay data-slot="dialog-overlay" className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"/>
      <Dialog.Content
        data-slot="dialog-content"
        className="fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:max-w-lg"
        aria-describedby={description ? descriptionId : undefined}
        onOpenAutoFocus={() => { previousFocus.current = document.activeElement as HTMLElement | null }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          requestAnimationFrame(() => {
            if (previousFocus.current?.isConnected && previousFocus.current !== document.body) previousFocus.current.focus()
            else portal?.querySelector<HTMLElement>("[data-task-create]")?.focus()
          })
        }}
      >
        <div data-slot="dialog-header" className="flex flex-col gap-2 text-left">
          <Dialog.Title data-slot="dialog-title" className="text-lg leading-none font-semibold">{title}</Dialog.Title>
          {description && <Dialog.Description id={descriptionId} className="text-sm text-muted-foreground">{description}</Dialog.Description>}
        </div>
        {children}
        <Dialog.Close data-slot="dialog-close" className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4">
          <X/><span className="sr-only">关闭对话框</span>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

function TaskForm({ task }: { task?: Task }) {
  const { saveTask, setEditor, storageError } = useTaskActions()
  const id = useId()
  const [title, setTitle] = useState(task?.title ?? "")
  const [label, setLabel] = useState(task?.label ?? labels[1].value)
  const [status, setStatus] = useState(task?.status ?? "todo")
  const [priority, setPriority] = useState(task?.priority ?? "medium")
  const [error, setError] = useState("")
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) { setError("请填写任务名称。"); return }
    saveTask({ title, label, status, priority })
  }
  const fields = useMemo(() => [
    { name: "标签", value: label, change: setLabel, items: labels },
    { name: "状态", value: status, change: setStatus, items: statuses },
    { name: "优先级", value: priority, change: setPriority, items: priorities },
  ], [label, priority, status])
  return <form onSubmit={submit} className="grid gap-5">
    <div className="grid gap-2"><Label htmlFor={id + "-title"}>任务名称</Label><Input id={id + "-title"} value={title} maxLength={180} onChange={(event) => { setTitle(event.target.value); setError("") }} placeholder="填写任务目标" aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined}/></div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{fields.map((field, index) => <div className="grid gap-2" key={field.name}><Label htmlFor={id + "-field-" + index}>{field.name}</Label><Select value={field.value} onValueChange={field.change}><SelectTrigger id={id + "-field-" + index} className="w-full"><SelectValue/></SelectTrigger><SelectContent>{field.items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div>)}</div>
    {(error || storageError) && <p id={id + "-error"} role="alert" className="text-sm text-destructive">{error || storageError}</p>}
    <div data-slot="dialog-footer" className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setEditor(null)}>取消</Button><Button type="submit">{task ? "保存修改" : "新增任务"}</Button></div>
  </form>
}

function ProfileForm() {
  const { profile, saveProfile, setProfileOpen, storageError } = useTaskActions()
  const id = useId()
  const [name, setName] = useState(profile.name)
  const [role, setRole] = useState(profile.role)
  const [error, setError] = useState("")
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !role.trim()) { setError("请填写姓名和所属团队。"); return }
    saveProfile(name, role)
  }
  return <form className="grid gap-5" onSubmit={submit}>
    <div className="grid gap-2"><Label htmlFor={id + "-name"}>姓名</Label><Input id={id + "-name"} maxLength={40} value={name} onChange={(event) => { setName(event.target.value); setError("") }}/></div>
    <div className="grid gap-2"><Label htmlFor={id + "-role"}>所属团队</Label><Input id={id + "-role"} maxLength={60} value={role} onChange={(event) => { setRole(event.target.value); setError("") }}/></div>
    {(error || storageError) && <p className="text-sm text-destructive" role="alert">{error || storageError}</p>}
    <div data-slot="dialog-footer" className="flex justify-end gap-2"><Button variant="outline" type="button" onClick={() => setProfileOpen(false)}>取消</Button><Button type="submit">保存资料</Button></div>
  </form>
}

export function TaskDialogs() {
  const { editor, setEditor, deleting, setDeleting, deleteTasks, profileOpen, setProfileOpen, storageError } = useTaskActions()
  return <>
    <TaskModal open={Boolean(editor)} onOpenChange={(open) => { if (!open) setEditor(null) }} title={editor?.kind === "edit" ? "编辑任务 " + editor.task.id : "新增任务"}>
      {editor && <TaskForm key={editor.kind === "edit" ? editor.task.id : "new"} task={editor.kind === "edit" ? editor.task : undefined}/>}
    </TaskModal>
    <TaskModal open={deleting.length > 0} onOpenChange={(open) => { if (!open) setDeleting([]) }} title={deleting.length > 1 ? "删除所选任务" : "删除任务"} description={deleting.length === 1 ? deleting[0].id + " · " + deleting[0].title : "将删除所选的 " + deleting.length + " 项任务，删除后无法恢复。"}>
      {deleting.length === 1 && <p className="text-sm text-muted-foreground">删除后无法恢复。</p>}
      {storageError && <p className="text-sm text-destructive" role="alert">{storageError}</p>}
      <div data-slot="dialog-footer" className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleting([])}>保留任务</Button><Button variant="destructive" onClick={deleteTasks}>删除任务</Button></div>
    </TaskModal>
    <TaskModal open={profileOpen} onOpenChange={setProfileOpen} title="成员资料">
      {profileOpen && <ProfileForm/>}
    </TaskModal>
  </>
}

