import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import type { TaskDraft } from "@/services/ai/taskDecomposer";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as { tasks?: TaskDraft[]; recordId?: string };
  if (!body.tasks?.length) {
    return NextResponse.json({ error: "请选择要导入的任务" }, { status: 400 });
  }

  const [project, users, count, currentUser] = await Promise.all([
    prisma.project.findUnique({ where: { id } }),
    prisma.user.findMany({ where: { status: "active" } }),
    prisma.task.count(),
    getCurrentUser(),
  ]);

  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });

  const ownerFor = (department: string) =>
    users.find((user) => user.department === department)?.id ??
    users.find((user) => user.role === "engineer")?.id ??
    currentUser.id;

  const start = new Date(project.startDate);
  let cursor = 0;
  const created = [];
  for (let index = 0; index < body.tasks.length; index += 1) {
    const draft = body.tasks[index];
    const startDate = new Date(start);
    startDate.setDate(startDate.getDate() + cursor);
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + draft.estimatedDays);
    cursor += draft.estimatedDays;

    created.push(
      await prisma.task.create({
        data: {
          taskNo: `TASK-2026-${String(count + index + 1).padStart(3, "0")}`,
          projectId: id,
          title: draft.title,
          description: `${draft.description}\n\n阶段：${draft.phase}\n风险：${draft.risks.join("；") || "无"}`,
          ownerId: ownerFor(draft.department),
          department: draft.department,
          priority: draft.priority,
          status: "todo",
          startDate,
          dueDate,
          progress: 0,
          dependencies: draft.dependencies.join(", "),
          aiSuggestion: `AI 建议负责人角色：${draft.suggestedOwnerRole}；预计 ${draft.estimatedDays} 天。`,
        },
      }),
    );
  }

  if (body.recordId) {
    await confirmAiRecord(body.recordId, currentUser.id);
  }

  return NextResponse.json({ tasks: created });
}
