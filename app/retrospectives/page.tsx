import { ProjectFilterForm } from "@/components/project/project-filter-form";
import { RetrospectiveActions } from "@/components/retrospective/retrospective-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RetrospectivesPage({ searchParams }: { searchParams: Promise<{ projectId?: string }> }) {
  const { projectId } = await searchParams;
  const projects = await prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } });
  const selected = projectId || projects[0]?.id || "";
  const retrospectives = await prisma.retrospective.findMany({ where: selected ? { projectId: selected } : undefined, include: { project: true } });
  return <div className="space-y-6"><div><p className="text-sm font-medium text-cyan-700">项目复盘</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">复盘与知识沉淀</h1></div><Card><CardHeader title="复盘操作" /><CardContent className="space-y-4"><ProjectFilterForm projects={projects} value={selected} basePath="/retrospectives" />{selected ? <RetrospectiveActions projectId={selected} /> : null}</CardContent></Card>{retrospectives.map((item)=><Card key={item.id}><CardHeader title={item.project.projectName} action={item.knowledgeBaseMarked ? <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">已沉淀知识库</Badge> : null} /><CardContent className="space-y-3 text-sm leading-6 text-slate-700"><p>{item.summary}</p><p><b>目标达成：</b>{item.goalAchievement ?? "待补充"}</p><p><b>进度分析：</b>{item.scheduleAnalysis ?? "待补充"}</p><p><b>成本分析：</b>{item.costAnalysis ?? "待补充"}</p><p><b>经验教训：</b>{item.knowledgeNotes}</p><p><b>改进措施：</b>{item.improvements}</p></CardContent></Card>)}</div>;
}
