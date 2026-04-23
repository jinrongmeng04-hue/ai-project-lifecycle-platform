import { Bell, Search } from "lucide-react";
import type { User } from "@prisma/client";

export function Topbar({ user }: { user: User }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:pl-72 lg:pr-6">
      <div className="relative w-full max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100"
          placeholder="搜索项目、客户、BOM、任务"
        />
      </div>
      <div className="flex items-center gap-3">
        <button className="inline-flex size-10 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-50" aria-label="通知">
          <Bell className="size-4" />
        </button>
        <div className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-slate-950 text-sm font-semibold text-white">
            {user.name.slice(0, 1)}
          </div>
          <div className="hidden text-sm leading-4 sm:block">
            <div className="font-medium text-slate-900">{user.name}</div>
            <div className="text-xs text-slate-500">{user.department}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
