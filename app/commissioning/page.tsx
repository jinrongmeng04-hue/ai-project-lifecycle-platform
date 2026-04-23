import { CommissioningActions } from "@/components/commissioning/commissioning-actions";
import { ProjectFilterForm } from "@/components/project/project-filter-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CommissioningPage({ searchParams }: { searchParams: Promise<{ projectId?: string }> }) {
  const { projectId } = await searchParams;
  const projects = await prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } });
  const selected = projectId || projects[0]?.id || "";
  const issues = await prisma.commissioningIssue.findMany({ where: selected ? { projectId: selected } : undefined, include: { project: true }, orderBy: { foundAt: "desc" } });
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-medium text-cyan-700">现场调试</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">调试问题与 AI 故障分析</h1></div>
      <Card><CardHeader title="调试操作" /><CardContent className="space-y-4"><ProjectFilterForm projects={projects} value={selected} basePath="/commissioning" />{selected ? <CommissioningActions projectId={selected} issueIds={issues.map((i)=>i.id)} /> : null}</CardContent></Card>
      <div className="space-y-3">
        {issues.map((issue) => <Card key={issue.id}><CardContent className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{issue.issueNo} · {issue.title}</span><Badge className={issue.severity === "critical" || issue.severity === "high" ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{issue.severity}</Badge><Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{issue.status}</Badge></div>
          <p className="text-sm text-slate-600">{issue.project.projectName} · {issue.station} · {issue.description}</p>
          <p className="text-xs text-slate-500">负责人：{issue.owner} · 创建：{formatDate(issue.createdAt)} · 根因：{issue.rootCause ?? "待记录"} · 解决方案：{issue.solution ?? "待记录"}</p>
          {issue.aiSuggestion ? <p className="rounded-md bg-cyan-50 p-2 text-sm text-cyan-900">AI 分析已生成</p> : null}
        </CardContent></Card>)}
      </div>
    </div>
  );
}
