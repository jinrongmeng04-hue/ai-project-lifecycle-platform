import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { projectCreateSchema } from "@/types/project";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = projectCreateSchema.safeParse({
    ...json,
    budget: Number(json.budget),
    opportunityId: json.opportunityId || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const count = await prisma.project.count();
  const project = await prisma.project.create({
    data: {
      projectNo: `PRJ-2026-${String(count + 1).padStart(3, "0")}`,
      projectName: parsed.data.projectName,
      customerName: parsed.data.customerName,
      projectManagerId: parsed.data.projectManagerId,
      projectType: parsed.data.projectType,
      background: parsed.data.background,
      objective: parsed.data.objective,
      scope: parsed.data.scope,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      budget: parsed.data.budget,
      priority: parsed.data.priority,
      riskLevel: parsed.data.riskLevel,
      opportunityId: parsed.data.opportunityId,
      members: {
        create: [{ userId: parsed.data.projectManagerId, role: "项目经理" }],
      },
    },
  });

  if (parsed.data.opportunityId) {
    await prisma.opportunity.update({
      where: { id: parsed.data.opportunityId },
      data: { status: "converted" },
    });
  }

  return NextResponse.json({ project });
}
