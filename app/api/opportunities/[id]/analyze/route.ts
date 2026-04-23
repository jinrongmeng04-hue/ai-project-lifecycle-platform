import { NextResponse } from "next/server";
import { analyzeOpportunity } from "@/services/ai/opportunityAnalyzer";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const opportunity = await prisma.opportunity.findUnique({ where: { id } });

  if (!opportunity) {
    return NextResponse.json({ error: "商机不存在" }, { status: 404 });
  }

  const analysis = await analyzeOpportunity({
    customerName: opportunity.customerName,
    industry: opportunity.industry,
    requirementText: opportunity.requirementText,
    estimatedBudget: opportunity.estimatedBudget,
    expectedDeliveryDate: opportunity.expectedDeliveryDate,
  });

  const record = await prisma.aiRecord.create({
    data: {
      module: "opportunity",
      relatedId: opportunity.id,
      prompt: "AI 商机分析 mock：可行性、预算、交付风险、相似案例和下一步建议",
      input: JSON.stringify({
        customerName: opportunity.customerName,
        industry: opportunity.industry,
        requirementText: opportunity.requirementText,
        estimatedBudget: opportunity.estimatedBudget,
        expectedDeliveryDate: opportunity.expectedDeliveryDate,
      }),
      output: JSON.stringify(analysis),
    },
  });

  return NextResponse.json({ analysis, recordId: record.id });
}
