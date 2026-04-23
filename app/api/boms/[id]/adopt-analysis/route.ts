import { NextResponse } from "next/server";
import { confirmAiRecord } from "@/lib/ai-records";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { BomAnalysisOutput } from "@/services/ai/bomAnalyzer";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as { analysis?: BomAnalysisOutput; recordId?: string };
  if (!body.analysis) return NextResponse.json({ error: "缺少分析结果" }, { status: 400 });
  for (const item of body.analysis.normalizedItems) {
    await prisma.bomItem.update({
      where: { id: item.id },
      data: {
        standardMaterialName: item.standardMaterialName,
        materialCode: item.materialCode,
        riskFlag: item.riskFlag,
        errorMessage: item.errorMessage,
      },
    });
  }
  await prisma.bom.update({ where: { id }, data: { status: body.analysis.canSubmitReview ? "reviewing" : "checking" } });
  if (body.recordId) {
    const user = await getCurrentUser();
    await confirmAiRecord(body.recordId, user.id);
  }
  return NextResponse.json({ ok: true });
}
