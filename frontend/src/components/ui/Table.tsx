import { cn } from '@/utils/format';
import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
  keyExtractor: (item: T) => string | number;
}

export default function Table<T>({ columns, data, onRowClick, emptyMessage = 'No data found', keyExtractor }: TableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-500 text-sm">{emptyMessage}</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800">
            {columns.map(col => (
              <th key={col.key} className={cn('px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider', col.className)}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr
              key={keyExtractor(item)}
              onClick={() => onRowClick?.(item)}
              className={cn(
                'border-b border-zinc-800/50 transition-colors',
                i % 2 === 0 ? 'bg-zinc-900/50' : 'bg-zinc-900/30',
                onRowClick && 'cursor-pointer hover:bg-zinc-800/50'
              )}
            >
              {columns.map(col => (
                <td key={col.key} className={cn('px-4 py-3 text-zinc-300', col.className)}>
                  {col.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
