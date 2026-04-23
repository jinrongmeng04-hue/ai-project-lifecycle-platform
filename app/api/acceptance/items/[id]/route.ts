import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json();
  const item = await prisma.acceptanceItem.update({ where: { id }, data: { status: body.status, evidenceUrl: body.evidenceUrl, remark: body.remark } });
  return NextResponse.json({ item });
}
