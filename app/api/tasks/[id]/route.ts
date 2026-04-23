import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { taskCreateSchema } from "@/types/task";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const json = await request.json();

  if (json.status && Object.keys(json).length === 1) {
    const task = await prisma.task.update({ where: { id }, data: { status: json.status } });
    return NextResponse.json({ task });
  }

  const parsed = taskCreateSchema.partial().safeParse({
    ...json,
    progress: json.progress == null ? undefined : Number(json.progress),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...parsed.data,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : undefined,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      dependencies: parsed.data.dependencies || undefined,
      aiSuggestion: parsed.data.aiSuggestion || undefined,
    },
  });

  return NextResponse.json({ task });
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
