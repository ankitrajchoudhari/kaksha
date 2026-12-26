"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { toCsv } from "@/lib/csv";
import { downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/format";
import { Button } from "./button";

export interface TableColumn<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Plain value for the CSV. Columns without one, such as buttons, are left out. */
  value?: (row: Row) => string | number;
  numeric?: boolean;
}

interface DataTableProps<Row> {
  caption: string;
  rows: Row[];
  columns: TableColumn<Row>[];
  rowKey: (row: Row) => string;
  empty: string;
  /** File name without the ending. Leave out to hide the download. */
  exportAs?: string;
  pageSize?: number;
}

export function DataTable<Row>({ caption, rows, columns, rowKey, empty, exportAs, pageSize = 25 }: DataTableProps<Row>) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * pageSize, (current + 1) * pageSize);

  function exportCsv() {
    const exportable = columns.flatMap(({ header, value }) => (value ? [{ header, value }] : []));
    downloadText(toCsv(rows, exportable), `${exportAs}.csv`);
  }

  if (rows.length === 0) return <p className="rounded-xl border border-dashed border-wall-deep bg-canvas p-6 text-muted">{empty}</p>;

  return (
    <div>
      <div className="relative overflow-x-auto rounded-xl border border-line bg-paper shadow-xs" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full border-collapse text-left text-base">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-canvas">
              {columns.map((column) => (
                <th key={column.header} scope="col" className={cn("eyebrow whitespace-nowrap px-4 py-3 text-muted", column.numeric && "text-right")}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)} className="border-b border-line align-top transition-colors last:border-b-0 hover:bg-canvas/70">
                {columns.map((column) => (
                  <td key={column.header} className={cn("px-4 py-3.5 leading-snug", column.numeric && "tabular whitespace-nowrap text-right")}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {pages > 1 && (
          <>
            <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
              Previous
            </Button>
            <span className="tabular text-muted">
              Page {current + 1} of {formatNumber(pages)}
            </span>
            <Button variant="outline" size="sm" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>
              Next
            </Button>
          </>
        )}
        {exportAs && (
          <Button variant="ghost" size="sm" onClick={exportCsv} className="ml-auto">
            <DownloadSimple size={18} /> Download CSV
          </Button>
        )}
      </div>
    </div>
  );
}
