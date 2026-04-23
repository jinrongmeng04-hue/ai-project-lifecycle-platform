"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu } from "lucide-react";
import { appName, navigationItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-slate-950 text-white lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-9 items-center justify-center rounded-md bg-cyan-400 text-slate-950">
          <Cpu className="size-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">自动化设备集成</div>
          <div className="truncate text-xs text-slate-400">AI Lifecycle Platform</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white",
                active && "bg-white text-slate-950 hover:bg-white hover:text-slate-950",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4 text-xs leading-5 text-slate-400">
        <p className="font-medium text-slate-200">{appName}</p>
        <p>AI 建议需人工确认后写入正式数据。</p>
      </div>
    </aside>
  );
}
