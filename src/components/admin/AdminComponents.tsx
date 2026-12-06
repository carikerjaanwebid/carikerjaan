import React from 'react';
import { LogOut, type LucideIcon } from 'lucide-react';

export interface AdminNavItem {
  id: string;
  label: string;
  Icon: LucideIcon;
  badgeCount?: number;
}

export function AdminSidebar({
  items,
  activeId,
  onSelect,
  onLogout,
}: {
  items: AdminNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-4">
      <nav aria-label="Menu administrator" className="space-y-1">
        {items.map((item) => {
          const isActive = activeId === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                isActive
                  ? 'bg-[#082B65] dark:bg-blue-700 text-white font-semibold'
                  : 'text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded tabular-nums ${
                    isActive
                      ? 'bg-[#FF8A00] text-white'
                      : 'bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Portal Admin</span>
        </button>
      </div>
    </aside>
  );
}

export function AdminHeader({
  title,
  subtitle,
  adminEmail,
  actions,
}: {
  title: string;
  subtitle: string;
  adminEmail: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#E5EAF1] dark:border-slate-800 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <p className="text-xs font-semibold text-[#FF8A00]">
          Portal Administrator · {adminEmail}
        </p>
        <h1 className="text-2xl font-bold text-[#082B65] dark:text-white mt-1">{title}</h1>
        <p className="text-sm text-[#687386] dark:text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function DashboardStatistic({
  label,
  value,
  subtext,
}: {
  label: string;
  value: number | string;
  subtext?: string;
}) {
  return (
    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5">
      <p className="text-xs font-medium text-[#687386] dark:text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums">{value}</p>
      {subtext && <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">{subtext}</p>}
    </div>
  );
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  emptyText = 'Belum ada data tersedia.',
}: {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  keyExtractor: (row: T) => string;
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-8 text-center text-sm text-[#687386] dark:text-slate-400">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-semibold text-[#687386] dark:text-slate-300 whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
          {rows.map((row) => (
            <tr key={keyExtractor(row)} className="hover:bg-[#F3F6FA]/60 dark:hover:bg-slate-800/40 transition-colors">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-sm text-[#182338] dark:text-slate-200 align-top ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
