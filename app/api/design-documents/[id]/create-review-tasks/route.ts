import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import type { DesignReviewOutput } from "@/services/ai/designReviewer";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as { review?: DesignReviewOutput; recordId?: string };
  if (!body.review?.suggestedTasks.length) {
    return NextResponse.json({ error: "没有可转任务的问题" }, { status: 400 });
  }

  const [document, users, count, currentUser] = await Promise.all([
    prisma.designDocument.findUnique({ where: { id }, include: { project: true } }),
    prisma.user.findMany({ where: { status: "active" } }),
    prisma.task.count(),
    getCurrentUser(),
  ]);
  if (!document) return NextResponse.json({ error: "设计资料不存在" }, { status: 404 });

  const ownerFor = (department: string) =>
    users.find((user) => user.department === department)?.id ??
    users.find((user) => user.role === "engineer")?.id ??
    currentUser.id;

  const created = [];
  for (let index = 0; index < body.review.suggestedTasks.length; index += 1) {
    const item = body.review.suggestedTasks[index];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 5 + index);
    created.push(
      await prisma.task.create({
        data: {
          taskNo: `TASK-2026-${String(count + index + 1).padStart(3, "0")}`,
          projectId: document.projectId,
          title: item.title,
          description: `${item.description}\n\n来源设计资料：${document.title} ${document.version}`,
          ownerId: ownerFor(item.department),
          department: item.department,
          priority: item.priority,
          status: "todo",
          startDate: new Date(),
          dueDate,
          progress: 0,
          aiSuggestion: "由 AI 设计检查问题转入正式任务，需人工跟进关闭。",
        },
      }),
    );
  }

  if (body.recordId) {
    await confirmAiRecord(body.recordId, currentUser.id);
  }

  return NextResponse.json({ tasks: created });
}
