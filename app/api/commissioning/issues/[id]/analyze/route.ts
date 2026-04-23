import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import { analyzeCommissioningIssue } from "@/services/ai/commissioningAssistant";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const issue = await prisma.commissioningIssue.findUnique({ where: { id }, include: { project: true } });
  if (!issue) return NextResponse.json({ error: "问题不存在" }, { status: 404 });
  const analysis = await analyzeCommissioningIssue({
    projectType: issue.project.projectType,
    station: issue.station,
    issueTitle: issue.title,
    issueDescription: issue.description,
    severity: issue.severity,
    relatedEquipment: issue.relatedEquipment ?? undefined,
  });
  const record = await createAiRecord({ module: "commissioning_analysis", relatedId: issue.id, prompt: "AI 调试故障分析 mock", input: issue, output: analysis });
  await prisma.commissioningIssue.update({ where: { id }, data: { aiSuggestion: JSON.stringify(analysis) } });
  return NextResponse.json({ analysis, recordId: record.id });
}
