import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const projectId = body.projectId as string;
  const recordId = body.recordId as string | undefined;
  const items = [...(body.docs?.fatChecklist ?? []), ...(body.docs?.satChecklist ?? [])].slice(0, 20);
  const user = await getCurrentUser();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7);
  const created = await Promise.all(items.map((item: { name: string; standard: string }) => prisma.acceptanceItem.create({
    data: { projectId, itemName: item.name, requirement: item.standard, owner: user.name, dueDate, status: "pending" },
  })));
  if (recordId) await confirmAiRecord(recordId, user.id);
  return NextResponse.json({ created });
}
