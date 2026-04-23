import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { projectStatusLabels, riskLevelLabels, statusTone } from "@/lib/constants";

export const dynamic = "force-dynamic";

const priorityLabels: Record<string, string> = {
  low: "低",
  medium: "中",
  high: "高",
  urgent: "紧急",
};

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    include: { projectManager: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-700">项目管理</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">项目全生命周期台账</h1>
          <p className="mt-2 text-sm text-slate-500">统一管理项目状态、预算、风险、进度和跨部门交付协作。</p>
        </div>
        <Link href="/projects/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800">
          <Plus className="size-4" />
          新建项目
        </Link>
      </div>

      <Card>
        <CardHeader title="项目列表" description="字段覆盖项目编号、客户、经理、状态、优先级、风险、周期和预算。" />
        <CardContent>
          <DataTable>
            <thead className="bg-slate-50">
              <tr>
                {["项目编号", "项目名称", "客户名称", "项目经理", "项目状态", "优先级", "风险等级", "开始时间", "计划结束", "预算"].map((header) => (
                  <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {projects.map((project) => (
                <tr key={project.id} className="transition hover:bg-cyan-50/50">
                  <td className="px-4 py-4 font-medium text-slate-950">
                    <Link href={`/projects/${project.id}`} className="hover:text-cyan-700">{project.projectNo}</Link>
                  </td>
                  <td className="px-4 py-4 text-slate-700">{project.projectName}</td>
                  <td className="px-4 py-4 text-slate-600">{project.customerName}</td>
                  <td className="px-4 py-4 text-slate-600">{project.projectManager.name}</td>
                  <td className="px-4 py-4">
                    <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{projectStatusLabels[project.status]}</Badge>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{priorityLabels[project.priority]}</td>
                  <td className="px-4 py-4">
                    <Badge className={statusTone[project.riskLevel]}>{riskLevelLabels[project.riskLevel]}</Badge>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{formatDate(project.startDate)}</td>
                  <td className="px-4 py-4 text-slate-600">{formatDate(project.endDate)}</td>
                  <td className="px-4 py-4 text-slate-600">{formatCurrency(project.budget)}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </CardContent>
      </Card>
    </div>
  );
}
