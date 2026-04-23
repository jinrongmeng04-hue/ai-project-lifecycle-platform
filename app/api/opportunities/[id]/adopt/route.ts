import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { confirmAiRecord } from "@/lib/ai-records";
import type { OpportunityAnalysisOutput } from "@/services/ai/opportunityAnalyzer";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as { recordId?: string; analysis?: OpportunityAnalysisOutput };

  if (!body.analysis) {
    return NextResponse.json({ error: "缺少 AI 分析结果" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const opportunity = await prisma.opportunity.update({
    where: { id },
    data: {
      aiSummary: body.analysis.requirementSummary,
      aiRisk: `${body.analysis.riskLevel}：${body.analysis.deliveryRisk}`,
      aiSuggestion: body.analysis.nextActionSuggestion,
      aiScore: body.analysis.aiScore,
      status: body.analysis.shouldCreateProject ? "qualified" : "rejected",
    },
  });

  if (body.recordId) {
    await confirmAiRecord(body.recordId, user.id);
  }

  return NextResponse.json({ opportunity });
}
