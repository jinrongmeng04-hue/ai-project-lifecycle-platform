import { AlertTriangle, Bot, CheckCircle2, Clock3, Factory, FileWarning, PackageCheck, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DepartmentWorkloadChart, ProjectProgressTrend, ProjectStatusChart } from "@/components/dashboard/dashboard-charts";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { projectStatusLabels, riskLevelLabels, statusTone, taskStatusLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

const today = new Date("2026-04-19T00:00:00.000Z");
const weekEnd = new Date("2026-04-26T23:59:59.999Z");

async function getDashboardData() {
  const [
    totalProjects,
    activeProjects,
    delayedProjects,
    highRiskProjects,
    pendingBoms,
    delayedPurchases,
    openIssues,
    acceptanceThisWeek,
    statusGroups,
    highRiskList,
    tasksByDepartment,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: { not: "closed" } } }),
    prisma.project.count({ where: { status: { not: "closed" }, endDate: { lt: today } } }),
    prisma.project.count({ where: { riskLevel: "high", status: { not: "closed" } } }),
    prisma.bom.count({ where: { status: { in: ["checking", "reviewing"] } } }),
    prisma.purchaseItem.count({ where: { status: "delayed" } }),
    prisma.commissioningIssue.count({ where: { status: { in: ["open", "processing"] } } }),
    prisma.acceptanceItem.count({ where: { dueDate: { gte: today, lte: weekEnd }, status: { in: ["pending", "ready"] } } }),
    prisma.project.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.project.findMany({
      where: { riskLevel: "high" },
      include: { tasks: true, projectManager: true },
      orderBy: { endDate: "asc" },
      take: 5,
    }),
    prisma.task.groupBy({ by: ["department"], _count: { _all: true } }),
  ]);

  const statusData = statusGroups.map((item) => ({
    name: projectStatusLabels[item.status] ?? item.status,
    value: item._count._all,
  }));

  const progressData = highRiskList.map((project) => ({
    name: project.projectNo.replace("PRJ-2026-", "P"),
    progress: project.tasks.length
      ? Math.round(project.tasks.reduce((sum, task) => sum + task.progress, 0) / project.tasks.length)
      : 0,
    risk: project.riskLevel === "high" ? 90 : project.riskLevel === "medium" ? 55 : 20,
  }));

  const workloadData = tasksByDepartment.map((item) => ({
    name: item.department.replace("部", ""),
    value: item._count._all,
  }));

  return {
    stats: [
      { label: "项目总数", value: totalProjects, icon: Factory, tone: "text-slate-700", hint: "全部项目" },
      { label: "进行中项目", value: activeProjects, icon: CheckCircle2, tone: "text-emerald-600", hint: "未关闭" },
      { label: "延期项目", value: delayedProjects, icon: Clock3, tone: "text-amber-600", hint: "结束日期已过" },
      { label: "高风险项目", value: highRiskProjects, icon: AlertTriangle, tone: "text-rose-600", hint: "需管理层关注" },
      { label: "BOM 待审核", value: pendingBoms, icon: PackageCheck, tone: "text-indigo-600", hint: "checking/reviewing" },
      { label: "采购延期", value: delayedPurchases, icon: ShoppingCart, tone: "text-orange-600", hint: "影响交付" },
      { label: "调试未关闭", value: openIssues, icon: FileWarning, tone: "text-red-600", hint: "open/processing" },
      { label: "本周待验收", value: acceptanceThisWeek, icon: ClipboardIcon, tone: "text-cyan-600", hint: "7 天内到期" },
    ],
    statusData,
    progressData,
    workloadData,
    highRiskList,
  };
}

function ClipboardIcon({ className }: { className?: string }) {
  return <PackageCheck className={className} />;
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const aiSuggestions = [
    "华东新能源 CCD 检测线 BOM 存在 3 个未匹配物料编码。",
    "华东新能源 CCD 检测线定制光源控制器采购周期可能影响现场调试。",
    "苏州精密非标装配机有 2 个调试问题超过 3 天未关闭。",
    "常州储能老线通讯升级验收资料包缺少维护手册。",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-700">AI 项目全生命周期管理</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">项目驾驶舱</h1>
          <p className="mt-2 text-sm text-slate-500">从商机、设计、BOM、采购、调试到验收的实时项目视图。</p>
        </div>
        <Badge className="bg-white text-slate-700 ring-slate-200">数据日期：2026-04-19</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
                </div>
                <div className="flex size-11 items-center justify-center rounded-md bg-slate-100">
                  <Icon className={`size-5 ${stat.tone}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
        <Card>
          <CardHeader title="项目状态分布" description="按生命周期阶段统计当前项目数量" />
          <CardContent>
            <ProjectStatusChart data={data.statusData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="项目进度趋势" description="高风险项目的任务平均进度视图" />
          <CardContent>
            <ProjectProgressTrend data={data.progressData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader title="高风险项目列表" description="按计划结束日期排序，优先处理临近或已延期项目" />
          <CardContent className="space-y-4">
            {data.highRiskList.map((project) => {
              const progress = project.tasks.length
                ? Math.round(project.tasks.reduce((sum, task) => sum + task.progress, 0) / project.tasks.length)
                : 0;
              return (
                <div key={project.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-950">{project.projectName}</h3>
                        <Badge className={statusTone[project.riskLevel]}>{riskLevelLabels[project.riskLevel]}风险</Badge>
                        <Badge className="bg-slate-50 text-slate-600 ring-slate-200">{projectStatusLabels[project.status]}</Badge>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">
                        {project.projectNo} · {project.customerName} · PM：{project.projectManager.name} · 预算 {formatCurrency(project.budget)}
                      </p>
                    </div>
                    <div className="text-sm text-slate-500">计划结束：{formatDate(project.endDate)}</div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-cyan-600" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>任务平均进度</span>
                    <span>{progress}%</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="AI 今日建议" description="仅作为建议，不直接修改正式业务数据" />
            <CardContent className="space-y-3">
              {aiSuggestions.map((item) => (
                <div key={item} className="flex gap-3 rounded-lg border border-cyan-100 bg-cyan-50 p-3">
                  <Bot className="mt-0.5 size-4 shrink-0 text-cyan-700" />
                  <p className="text-sm leading-6 text-slate-700">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader title="部门任务负载" description="按部门聚合当前 seed 任务数" />
            <CardContent>
              <DepartmentWorkloadChart data={data.workloadData} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="任务状态说明" description="MVP 阶段先建立统一状态语言，后续扩展 DnD 看板" />
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(taskStatusLabels).map(([key, label]) => (
              <Badge key={key} className="bg-white text-slate-700 ring-slate-200">
                {label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
