import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const opportunity = await prisma.opportunity.findUnique({ where: { id }, include: { project: true } });

  if (!opportunity) {
    return NextResponse.json({ error: "商机不存在" }, { status: 404 });
  }

  if (opportunity.project) {
    return NextResponse.json({ error: "该商机已转为项目" }, { status: 409 });
  }

  const currentUser = await getCurrentUser();
  const projectManager =
    (await prisma.user.findFirst({ where: { role: "project_manager", status: "active" } })) ?? currentUser;
  const projectCount = await prisma.project.count();
  const project = await prisma.project.create({
    data: {
      projectNo: `PRJ-2026-${String(projectCount + 1).padStart(3, "0")}`,
      projectName: `${opportunity.customerName} 自动化集成项目`,
      customerName: opportunity.customerName,
      projectManagerId: projectManager.id,
      projectType: opportunity.industry,
      background: opportunity.requirementText,
      objective: "完成项目立项、设计、BOM、采购、调试、验收和知识沉淀闭环。",
      scope: "MVP 自动生成初始项目范围，正式范围需项目经理确认。",
      startDate: new Date(),
      endDate: opportunity.expectedDeliveryDate,
      budget: opportunity.estimatedBudget,
      status: "initiating",
      priority: opportunity.aiScore && opportunity.aiScore < 65 ? "high" : "medium",
      riskLevel: opportunity.aiRisk?.includes("high") || opportunity.aiRisk?.includes("高") ? "high" : "medium",
      opportunityId: opportunity.id,
      members: {
        create: [
          { userId: projectManager.id, role: "项目经理" },
          { userId: currentUser.id, role: "立项发起人" },
        ],
      },
    },
  });

  await prisma.opportunity.update({
    where: { id: opportunity.id },
    data: { status: "converted" },
  });

  return NextResponse.json({ project });
}
