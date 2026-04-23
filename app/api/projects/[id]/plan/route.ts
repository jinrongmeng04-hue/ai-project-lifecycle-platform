import { NextResponse } from "next/server";
import { planProject } from "@/services/ai/projectPlanner";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });

  if (!project) {
    return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  }

  const plan = await planProject({
    projectName: project.projectName,
    customerName: project.customerName,
    background: project.background,
    objective: project.objective,
    scope: project.scope,
    budget: project.budget,
    startDate: project.startDate,
    endDate: project.endDate,
    projectType: project.projectType,
  });

  const record = await prisma.aiRecord.create({
    data: {
      module: "project_planning",
      relatedId: project.id,
      prompt: "AI 项目规划 mock：生成立项书、目标、范围、交付物、里程碑、资源计划和风险建议",
      input: JSON.stringify({
        projectName: project.projectName,
        customerName: project.customerName,
        background: project.background,
        objective: project.objective,
        scope: project.scope,
        budget: project.budget,
        startDate: project.startDate,
        endDate: project.endDate,
        projectType: project.projectType,
      }),
      output: JSON.stringify(plan),
    },
  });

  return NextResponse.json({ plan, recordId: record.id });
}
