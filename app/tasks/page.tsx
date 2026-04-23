import Link from "next/link";
import { TaskDecomposer } from "@/components/task/task-decomposer";
import { TaskForm } from "@/components/task/task-form";
import { TasksBoard } from "@/components/task/tasks-board";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;
  const [projects, users, tasks] = await Promise.all([
    prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ select: { id: true, name: true, department: true }, where: { status: "active" } }),
    prisma.task.findMany({
      where: projectId ? { projectId } : undefined,
      include: { project: true, owner: true },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  const selectedProjectId = projectId || projects[0]?.id || "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-700">任务管理</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">项目任务看板</h1>
          <p className="mt-2 text-sm text-slate-500">支持项目筛选、新建任务、任务详情评论、AI 拆解导入和拖拽状态流转。</p>
        </div>
        <Link href={selectedProjectId ? `/projects/${selectedProjectId}` : "/projects"} className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
          返回项目详情
        </Link>
      </div>

      <Card>
        <CardHeader title="任务操作" description="从项目目标和范围生成任务草案，人工勾选后导入正式任务。" />
        <CardContent className="space-y-4">
          <form className="max-w-xl">
            <Select name="projectId" defaultValue={selectedProjectId}>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
            </Select>
            <button className="mt-3 inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 hover:bg-slate-50" formAction="/tasks" formMethod="get">
              按项目筛选
            </button>
          </form>
          <TaskForm options={{ projects, users }} defaultProjectId={selectedProjectId} />
          {selectedProjectId ? <TaskDecomposer projectId={selectedProjectId} /> : null}
        </CardContent>
      </Card>

      <TasksBoard
        tasks={tasks.map((task) => ({
          id: task.id,
          title: task.title,
          status: task.status,
          progress: task.progress,
          projectId: task.projectId,
          projectName: task.project.projectName,
          ownerName: task.owner.name,
          department: task.department,
          priority: task.priority,
          dueDate: task.dueDate.toISOString(),
          riskTag: task.aiSuggestion ?? undefined,
        }))}
      />
    </div>
  );
}
