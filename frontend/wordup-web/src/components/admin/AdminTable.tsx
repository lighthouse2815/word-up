import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type AdminTableColumn<T> = {
  id: string;
  header: string;
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T, index: number) => ReactNode;
};

type AdminTableProps<T> = {
  columns: AdminTableColumn<T>[];
  emptyDescription: string;
  emptyTitle: string;
  rows: T[];
  rowKey: (row: T, index: number) => string;
};

export function AdminTable<T>({
  columns,
  emptyDescription,
  emptyTitle,
  rows,
  rowKey,
}: AdminTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-[color:var(--line)]/28 bg-[color:var(--paper)]/72 px-6 py-10 text-center shadow-[var(--shadow-soft)]">
        <h3 className="text-lg font-bold text-[color:var(--ink)]">{emptyTitle}</h3>
        <p className="mt-2 text-sm leading-7 text-[color:var(--ink)]/72">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-[color:var(--line)]/18 bg-white/88 shadow-[var(--shadow-soft)]">
      <div className="overflow-x-auto">
        <table className="min-w-[760px] border-collapse md:min-w-full">
          <thead className="bg-[color:var(--paper)]/88">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/58',
                    column.headerClassName,
                  )}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={rowKey(row, index)}
                className="border-t border-[color:var(--line)]/14 align-top odd:bg-white/76 even:bg-[color:var(--paper)]/32 hover:bg-[color:var(--blue)]/14"
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      'px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/82',
                      column.cellClassName,
                    )}
                  >
                    {column.render(row, index)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
