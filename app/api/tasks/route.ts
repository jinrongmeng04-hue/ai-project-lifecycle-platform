import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { taskCreateSchema } from "@/types/task";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = taskCreateSchema.safeParse({
    ...json,
    progress: Number(json.progress ?? 0),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const count = await prisma.task.count();
  const task = await prisma.task.create({
    data: {
      taskNo: `TASK-2026-${String(count + 1).padStart(3, "0")}`,
      projectId: parsed.data.projectId,
      title: parsed.data.title,
      description: parsed.data.description,
      ownerId: parsed.data.ownerId,
      department: parsed.data.department,
      priority: parsed.data.priority,
      status: parsed.data.status,
      startDate: new Date(parsed.data.startDate),
      dueDate: new Date(parsed.data.dueDate),
      progress: parsed.data.progress,
      dependencies: parsed.data.dependencies || null,
      aiSuggestion: parsed.data.aiSuggestion || null,
    },
  });

  return NextResponse.json({ task });
}
