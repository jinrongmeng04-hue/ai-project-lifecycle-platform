import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import { analyzeBom } from "@/services/ai/bomAnalyzer";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const bom = await prisma.bom.findUnique({ where: { id }, include: { items: true } });
  if (!bom) return NextResponse.json({ error: "BOM 不存在" }, { status: 404 });
  await prisma.bom.update({ where: { id }, data: { status: "checking" } });
  const analysis = await analyzeBom({ projectId: bom.projectId, bomId: bom.id, bomItems: bom.items });
  const record = await createAiRecord({
    module: "bom_analysis",
    relatedId: bom.id,
    prompt: "AI BOM 分析 mock：物料规范化、编码匹配、异常、长周期、价格、替代料和重复风险",
    input: { bomId: bom.id, items: bom.items },
    output: analysis,
  });
  return NextResponse.json({ analysis, recordId: record.id });
}
