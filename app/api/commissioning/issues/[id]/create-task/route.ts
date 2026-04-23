import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { recordId } = (await request.json().catch(() => ({}))) as { recordId?: string };
  const issue = await prisma.commissioningIssue.findUnique({ where: { id }, include: { project: true } });
  if (!issue) return NextResponse.json({ error: "问题不存在" }, { status: 404 });
  const user = await getCurrentUser();
  const count = await prisma.task.count();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 3);
  const task = await prisma.task.create({
    data: {
      taskNo: `TASK-2026-${String(count + 1).padStart(3, "0")}`,
      projectId: issue.projectId,
      title: `解决调试问题：${issue.title}`,
      description: `${issue.description}\n\n工位：${issue.station}\nAI 分析：${issue.aiSuggestion ?? "待分析"}`,
      ownerId: user.id,
      department: "现场调试部",
      priority: issue.severity === "critical" ? "urgent" : issue.severity === "high" ? "high" : "medium",
      status: "todo",
      startDate: new Date(),
      dueDate,
      progress: 0,
      aiSuggestion: "由调试问题一键生成，需关闭后回填根因和解决方案。",
    },
  });
  if (recordId) await confirmAiRecord(recordId, user.id);
  return NextResponse.json({ task });
}
