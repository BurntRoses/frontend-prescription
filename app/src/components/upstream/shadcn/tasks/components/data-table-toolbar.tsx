"use client"

import { type Table, type RowData } from "@tanstack/react-table"
import { Bookmark, X } from "../task-icons"

import { Button } from "../../ui/button"
import { Input } from "../../ui/input"
import { DataTableViewOptions } from "./data-table-view-options"

import { useTaskActions } from "../task-actions"
import { taskSchema } from "../data/schema"
import { priorities, statuses } from "../data/data"
import { DataTableFacetedFilter } from "./data-table-faceted-filter"

interface DataTableToolbarProps<TData extends RowData> {
  table: Table<TData>
}

export function DataTableToolbar<TData extends RowData>({
  table,
}: DataTableToolbarProps<TData>) {
  const actions = useTaskActions()
  const selected = table.getFilteredSelectedRowModel().rows
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <Input
          aria-label="搜索任务名称"
          placeholder="搜索任务名称…"
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
          className="h-8 w-[150px] lg:w-[250px]"
        />
        {table.getColumn("status") && (
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="状态"
            options={statuses}
          />
        )}
        {table.getColumn("priority") && (
          <DataTableFacetedFilter
            column={table.getColumn("priority")}
            title="优先级"
            options={priorities}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => table.resetColumnFilters()}
          >
            重置筛选
            <X />
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <DataTableViewOptions table={table} />
        {selected.length > 0 && <Button variant="outline" size="sm" onClick={() => actions.setDeleting(selected.map((row) => taskSchema.parse(row.original)))}>删除所选（{selected.length}）</Button>}
        <Button data-action-role="secondary" size="sm" variant={actions.favoritesOnly ? "secondary" : "outline"} aria-pressed={actions.favoritesOnly} onClick={() => actions.setFavoritesOnly(!actions.favoritesOnly)}><Bookmark/>{actions.favoritesOnly ? "已收藏" : "收藏"}</Button>
        <Button data-action-role="primary" size="sm" data-task-create onClick={() => actions.setEditor({ kind: "new" })}>新增任务</Button>
      </div>
    </div>
  )
}
