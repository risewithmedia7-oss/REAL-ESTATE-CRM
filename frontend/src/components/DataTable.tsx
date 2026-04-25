import React from 'react';
import { ChevronDown } from 'lucide-react';

interface Column<T> {
  header: string;
  accessor: keyof T;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  sortField?: keyof T;
  sortOrder?: 'asc' | 'desc';
  onSort?: (field: keyof T) => void;
}

function DataTable<T extends Record<string, unknown>>(
  {
    columns,
    data,
    keyField,
    onRowClick,
    isLoading,
    sortField,
    sortOrder,
    onSort,
  }: DataTableProps<T>
) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={`px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider ${
                  col.width || ''
                } cursor-pointer hover:bg-slate-100 transition-colors`}
                onClick={() => onSort?.(col.accessor)}
              >
                <div className="flex items-center gap-2">
                  {col.header}
                  {sortField === col.accessor && (
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        sortOrder === 'desc' ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-slate-600">
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-slate-600">
                No data found
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr
                key={String(row[keyField])}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-slate-100 transition-colors ${
                  onRowClick ? 'hover:bg-slate-50 cursor-pointer' : ''
                }`}
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className="px-6 py-4 text-sm text-slate-900">
                    {col.render
                      ? col.render(row[col.accessor], row)
                      : String(row[col.accessor])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
