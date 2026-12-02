import {
  type RowData,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
} from "@tanstack/react-table"

// Compatibility adapter for the pinned v9 example on this project's v8 runtime.
// Feature responsibilities and the row-model pipeline match the upstream source.
export function features<TData extends RowData>() {
  return {
    getCoreRowModel: getCoreRowModel<TData>(),
    getFacetedRowModel: getFacetedRowModel<TData>(),
    getFacetedUniqueValues: getFacetedUniqueValues<TData>(),
    getFilteredRowModel: getFilteredRowModel<TData>(),
    getPaginationRowModel: getPaginationRowModel<TData>(),
    getSortedRowModel: getSortedRowModel<TData>(),
  }
}
