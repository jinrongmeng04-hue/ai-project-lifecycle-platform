import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import { generateAcceptanceDocs } from "@/services/ai/acceptanceGenerator";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId: string };
  const project = await prisma.project.findUnique({ where: { id: projectId }, include: { boms: { include: { items: true } }, commissioningIssues: true, opportunity: true } });
  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  const docs = await generateAcceptanceDocs({
    projectObjective: project.objective,
    projectScope: project.scope,
    bomSummary: `${project.boms.flatMap((bom) => bom.items).length} 行物料`,
    commissioningIssues: project.commissioningIssues.map((issue) => issue.title),
    customerRequirement: project.opportunity?.requirementText ?? project.background,
  });
  const record = await createAiRecord({ module: "acceptance_generation", relatedId: project.id, prompt: "AI 生成 FAT/SAT/验收资料 mock", input: { projectId }, output: docs });
  return NextResponse.json({ docs, recordId: record.id });
}
