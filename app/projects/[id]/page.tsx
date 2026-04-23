import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectAiPanel } from "@/components/project/project-ai-panel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { projectStatusLabels, riskLevelLabels, statusTone, taskStatusLabels } from "@/lib/constants";
import type { ProjectPlanningOutput } from "@/services/ai/projectPlanner";

export const dynamic = "force-dynamic";

function parsePlan(output: string | null | undefined): ProjectPlanningOutput | null {
  if (!output) return null;
  try {
    return JSON.parse(output) as ProjectPlanningOutput;
  } catch {
    return null;
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      projectManager: true,
      members: { include: { user: true } },
      tasks: { include: { owner: true }, orderBy: { dueDate: "asc" } },
      boms: { include: { items: true } },
      purchaseItems: true,
      commissioningIssues: true,
      acceptanceItems: true,
    },
  });

  if (!project) notFound();

  const latestPlanRecord = await prisma.aiRecord.findFirst({
    where: { module: "project_planning", relatedId: project.id },
    orderBy: { createdAt: "desc" },
  });
  const latestPlan = parsePlan(latestPlanRecord?.output);
  const taskGroups = Object.entries(taskStatusLabels).map(([status, label]) => ({
    status,
    label,
    count: project.tasks.filter((task) => task.status === status).length,
  }));
  const milestones = latestPlan?.milestones ?? [
    { name: "立项评审", plannedDate: formatDate(project.startDate), ownerRole: "项目经理", description: "确认项目目标、范围、预算、计划和关键风险。" },
    { name: "计划结束", plannedDate: formatDate(project.endDate), ownerRole: "项目经理", description: "完成客户验收和交付资料确认。" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700">
            <ArrowLeft className="size-4" />
            返回项目列表
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-950">{project.projectName}</h1>
            <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{projectStatusLabels[project.status]}</Badge>
            <Badge className={statusTone[project.riskLevel]}>{riskLevelLabels[project.riskLevel]}风险</Badge>
          </div>
          <p className="mt-2 text-sm text-slate-500">{project.projectNo} · {project.customerName} · {project.projectType}</p>
        </div>
        <Link href={`/tasks?projectId=${project.id}`} className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
          查看任务看板
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="项目基本信息" description="项目生命周期主数据" />
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Info label="项目经理" value={project.projectManager.name} />
              <Info label="项目状态" value={projectStatusLabels[project.status]} />
              <Info label="优先级" value={project.priority} />
              <Info label="风险等级" value={riskLevelLabels[project.riskLevel]} />
              <Info label="开始时间" value={formatDate(project.startDate)} />
              <Info label="计划结束" value={formatDate(project.endDate)} />
              <Info label="预算" value={formatCurrency(project.budget)} />
              <Info label="成员数" value={`${project.members.length} 人`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="项目目标与范围" />
            <CardContent className="space-y-4">
              <Info label="项目背景/立项书" value={project.background} />
              <Info label="项目目标" value={project.objective} />
              <Info label="项目范围" value={project.scope} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="项目成员" description="后续可扩展成员增删和权限配置" />
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {project.members.map((member) => (
                <div key={member.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="font-medium text-slate-950">{member.user.name}</div>
                  <p className="mt-1 text-sm text-slate-500">{member.role} · {member.user.department}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="项目里程碑" description="优先展示 AI 计划草案中的里程碑" />
            <CardContent className="space-y-3">
              {milestones.map((milestone) => (
                <div key={milestone.name} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-950">{milestone.name}</span>
                    <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{milestone.plannedDate}</Badge>
                    <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{milestone.ownerRole}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{milestone.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="AI 立项建议" description="生成后可编辑并采纳，采纳会更新项目字段并写入 AI 记录。" />
            <CardContent>
              <ProjectAiPanel projectId={project.id} initialPlan={latestPlan} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="任务概览" />
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {taskGroups.map((item) => (
                <div key={item.status} className="rounded-lg border border-slate-200 p-3">
                  <div className="text-sm text-slate-500">{item.label}</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-950">{item.count}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <SummaryGrid
            title="交付链路状态"
            items={[
              { label: "BOM", value: project.boms.length ? `${project.boms[0].status} · ${project.boms[0].items.length} 行` : "未创建" },
              { label: "采购", value: `${project.purchaseItems.filter((item) => item.status === "delayed").length} 个延期 / ${project.purchaseItems.length} 项` },
              { label: "调试问题", value: `${project.commissioningIssues.filter((item) => item.status !== "closed").length} 个未关闭` },
              { label: "验收", value: `${project.acceptanceItems.filter((item) => item.status === "pending" || item.status === "ready").length} 项待处理` },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-800">{value}</div>
    </div>
  );
}

function SummaryGrid({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <Card>
      <CardHeader title={title} />
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="rounded-lg border border-slate-200 p-3">
            <div className="text-sm text-slate-500">{item.label}</div>
            <div className="mt-2 text-sm font-semibold text-slate-950">{item.value}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
