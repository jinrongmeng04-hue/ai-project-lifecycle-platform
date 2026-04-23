import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const count = await prisma.commissioningIssue.count();
  const issue = await prisma.commissioningIssue.create({
    data: {
      projectId: body.projectId,
      issueNo: `ISS-2026-${String(count + 1).padStart(3, "0")}`,
      station: body.station || "未指定工位",
      title: body.title,
      description: body.description,
      severity: body.severity || "medium",
      status: body.status || "open",
      owner: body.owner || "调试负责人",
      relatedEquipment: body.relatedEquipment || null,
    },
  });
  return NextResponse.json({ issue });
}
