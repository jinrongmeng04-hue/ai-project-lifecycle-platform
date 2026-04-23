import { AcceptanceActions } from "@/components/acceptance/acceptance-actions";
import { ProjectFilterForm } from "@/components/project/project-filter-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AcceptancePage({ searchParams }: { searchParams: Promise<{ projectId?: string }> }) {
  const { projectId } = await searchParams;
  const projects = await prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } });
  const selected = projectId || projects[0]?.id || "";
  const items = await prisma.acceptanceItem.findMany({ where: selected ? { projectId: selected } : undefined, include: { project: true }, orderBy: { dueDate: "asc" } });
  return <div className="space-y-6"><div><p className="text-sm font-medium text-cyan-700">交付验收</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">验收清单与 AI 文档</h1></div><Card><CardHeader title="验收操作" /><CardContent className="space-y-4"><ProjectFilterForm projects={projects} value={selected} basePath="/acceptance" />{selected ? <AcceptanceActions projectId={selected} /> : null}</CardContent></Card><div className="space-y-3">{items.map((item)=><Card key={item.id}><CardContent><div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{item.itemName}</span><Badge className={item.status === "failed" ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{item.status}</Badge></div><p className="mt-2 text-sm text-slate-600">{item.project.projectName} · {item.requirement}</p><p className="mt-1 text-xs text-slate-500">截止：{formatDate(item.dueDate)} · 证据：{item.evidenceUrl ?? "无"} · 备注：{item.remark ?? "无"}</p></CardContent></Card>)}</div></div>;
}
