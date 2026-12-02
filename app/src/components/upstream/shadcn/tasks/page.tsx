import { columns } from "./components/columns"
import { DataTable } from "./components/data-table"
import { UserNav } from "./components/user-nav"
import { TasksProvider, TaskDialogs, useTaskActions } from "./task-actions"
import {lazy,Suspense} from 'react';
import {usePreset} from '../../../presets/PresetPrimitives';
const TaskConfiguration=lazy(()=>import('./TaskConfiguration'));

function TaskPageContent() {
  const {recipe}=usePreset();
  const { tasks, favorites, favoritesOnly, notice, storageError } = useTaskActions()
  const visibleTasks = favoritesOnly
    ? tasks.filter((task) => favorites.includes(task.id))
    : tasks

  return (
    <div data-prescription-group className="flex h-full flex-1 flex-col gap-8 p-5 md:p-8">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">本月任务</h1>
        </div>
        <div className="flex items-center gap-2">
          <UserNav />
        </div>
      </div>
      {(notice || storageError) && (
        <p
          className={storageError ? "text-sm text-destructive" : "sr-only"}
          role={storageError ? "alert" : "status"}
          aria-live="polite"
        >
          {storageError || notice}
        </p>
      )}
      {recipe.compositionId==='team-toolkit'&&<Suspense fallback={null}><TaskConfiguration/></Suspense>}
      <DataTable data={visibleTasks} columns={columns} />
      <TaskDialogs />
    </div>
  )
}

export function TasksPreset() {
  return (
    <TasksProvider>
      <TaskPageContent />
    </TasksProvider>
  )
}

export default TasksPreset
