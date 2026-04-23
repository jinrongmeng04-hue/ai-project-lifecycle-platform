import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import { generateRetrospective } from "@/services/ai/retrospectiveGenerator";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId: string };
  const project = await prisma.project.findUnique({ where: { id: projectId }, include: { tasks: true, boms: { include: { items: true } }, purchaseItems: true, commissioningIssues: true, acceptanceItems: true } });
  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  const report = await generateRetrospective({ projectInfo: project, tasks: project.tasks, bomItems: project.boms.flatMap((bom) => bom.items), purchaseItems: project.purchaseItems, commissioningIssues: project.commissioningIssues, acceptanceItems: project.acceptanceItems });
  const record = await createAiRecord({ module: "retrospective_generation", relatedId: project.id, prompt: "AI 生成项目复盘报告 mock", input: { projectId }, output: report });
  return NextResponse.json({ report, recordId: record.id });
}
