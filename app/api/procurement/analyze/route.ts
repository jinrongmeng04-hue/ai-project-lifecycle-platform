import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import { adviseProcurement } from "@/services/ai/procurementAdvisor";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId?: string };
  if (!projectId) return NextResponse.json({ error: "缺少项目" }, { status: 400 });
  const project = await prisma.project.findUnique({ where: { id: projectId }, include: { purchaseItems: true, boms: { include: { items: true } } } });
  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  const commissioningStartDate = new Date(project.endDate);
  commissioningStartDate.setDate(commissioningStartDate.getDate() - 20);
  const bomItems = project.boms.flatMap((bom) => bom.items);
  const report = await adviseProcurement({ projectEndDate: project.endDate, commissioningStartDate, purchaseItems: project.purchaseItems, bomItems });
  const record = await createAiRecord({ module: "procurement_analysis", relatedId: project.id, prompt: "AI 采购风险分析 mock", input: { projectId }, output: report });
  await Promise.all(project.purchaseItems.map((item) => {
    const high = item.status === "delayed" || new Date(item.expectedArrivalDate) > commissioningStartDate;
    return prisma.purchaseItem.update({ where: { id: item.id }, data: { riskLevel: high ? "high" : "medium", aiSuggestion: report.summary } });
  }));
  return NextResponse.json({ report, recordId: record.id });
}
