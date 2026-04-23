"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardColors } from "@/lib/constants";

export function ProjectStatusChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
            {data.map((_, index) => (
              <Cell key={index} fill={dashboardColors[index % dashboardColors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value ?? 0} 个`, "项目数"]} />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ background: dashboardColors[index % dashboardColors.length] }} />
            <span>{item.name}</span>
            <span className="font-semibold text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectProgressTrend({
  data,
}: {
  data: { name: string; progress: number; risk: number }[];
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="progress" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value, name) => [`${value ?? 0}%`, name === "progress" ? "平均进度" : "风险指数"]} />
          <Area type="monotone" dataKey="progress" stroke="#2563eb" fill="url(#progress)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentWorkloadChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -24, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value) => [`${value ?? 0} 项`, "任务数"]} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#0891b2" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
