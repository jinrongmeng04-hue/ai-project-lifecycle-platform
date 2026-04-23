import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DeleteTaskButton, TaskCommentForm, TaskStatusEditor } from "@/components/task/task-detail-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { taskStatusLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      project: true,
      owner: true,
      comments: { include: { author: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!task) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href={`/tasks?projectId=${task.projectId}`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700">
            <ArrowLeft className="size-4" />
            返回任务看板
          </Link>
          <h1 className="mt-3 text-2xl font-semibold text-slate-950">{task.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{task.taskNo} · {task.project.projectName}</p>
        </div>
        <DeleteTaskButton taskId={task.id} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader title="任务详情" />
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{taskStatusLabels[task.status]}</Badge>
              <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{task.owner.name}</Badge>
              <Badge className="bg-amber-50 text-amber-700 ring-amber-200">{task.priority}</Badge>
            </div>
            <Info label="描述" value={task.description} />
            <Info label="部门" value={task.department} />
            <Info label="时间" value={`${formatDate(task.startDate)} - ${formatDate(task.dueDate)}`} />
            <Info label="进度" value={`${task.progress}%`} />
            <Info label="依赖" value={task.dependencies ?? "无"} />
            <Info label="AI 建议/风险标签" value={task.aiSuggestion ?? "无"} />
            <TaskStatusEditor taskId={task.id} status={task.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="任务评论" description="记录处理过程、风险变化和评审意见" />
          <CardContent className="space-y-4">
            <TaskCommentForm taskId={task.id} />
            <div className="space-y-3">
              {task.comments.map((comment) => (
                <div key={comment.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="text-sm font-medium text-slate-950">{comment.author.name}</div>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{comment.content}</p>
                  <p className="mt-2 text-xs text-slate-400">{formatDate(comment.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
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
