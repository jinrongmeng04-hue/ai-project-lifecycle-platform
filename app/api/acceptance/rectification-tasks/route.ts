import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId: string };
  const failed = await prisma.acceptanceItem.findMany({ where: { projectId, status: "failed" } });
  const user = await getCurrentUser();
  const count = await prisma.task.count();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 5);
  const tasks = await Promise.all(failed.map((item, index) => prisma.task.create({ data: {
    taskNo: `TASK-2026-${String(count + index + 1).padStart(3, "0")}`,
    projectId,
    title: `验收整改：${item.itemName}`,
    description: `${item.requirement}\n证据：${item.evidenceUrl ?? "无"}\n备注：${item.remark ?? "无"}`,
    ownerId: user.id,
    department: "项目管理部",
    priority: "high",
    status: "todo",
    startDate: new Date(),
    dueDate,
    progress: 0,
    aiSuggestion: "由未通过验收项生成整改任务。",
  }})));
  return NextResponse.json({ tasks });
}
