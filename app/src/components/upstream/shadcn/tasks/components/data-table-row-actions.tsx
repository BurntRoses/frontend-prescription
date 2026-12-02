"use client"

import { type Row, type RowData } from "@tanstack/react-table"
import { MoreHorizontal } from "../task-icons"

import { Button } from "../../ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu"

import { labels } from "../data/data"
import { taskSchema } from "../data/schema"
import { useTaskActions } from "../task-actions"

interface DataTableRowActionsProps<TData extends RowData> {
  row: Row<TData>
}

export function DataTableRowActions<TData extends RowData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const task = taskSchema.parse(row.original)
  const actions = useTaskActions()
  const favorite = actions.favorites.includes(task.id)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 data-[state=open]:bg-muted"
          aria-label={"操作任务 " + task.id}
        >
          <MoreHorizontal />
          <span className="sr-only">打开任务操作</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[160px]">
        <DropdownMenuItem onSelect={() => requestAnimationFrame(() => actions.setEditor({ kind: "edit", task }))}>编辑任务</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.copyTask(task)}>复制任务</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.toggleFavorite(task)}>{favorite ? "取消收藏" : "收藏任务"}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>标签</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={task.label} onValueChange={(label) => actions.changeLabel(task, label)}>
              {labels.map((label) => (
                <DropdownMenuRadioItem key={label.value} value={label.value}>
                  {label.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => requestAnimationFrame(() => actions.setDeleting([task]))}>
          删除任务
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
