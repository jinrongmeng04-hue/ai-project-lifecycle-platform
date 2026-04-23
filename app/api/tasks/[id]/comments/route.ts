import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as { content?: string };
  if (!body.content?.trim()) {
    return NextResponse.json({ error: "评论不能为空" }, { status: 400 });
  }
  const user = await getCurrentUser();
  const comment = await prisma.taskComment.create({
    data: {
      taskId: id,
      authorId: user.id,
      content: body.content.trim(),
    },
  });
  return NextResponse.json({ comment });
}
