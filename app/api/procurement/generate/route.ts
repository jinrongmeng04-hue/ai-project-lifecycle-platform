import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId?: string };
  if (!projectId) return NextResponse.json({ error: "缺少项目" }, { status: 400 });
  const bom = await prisma.bom.findFirst({ where: { projectId }, include: { items: true }, orderBy: { createdAt: "desc" } });
  if (!bom) return NextResponse.json({ error: "项目暂无 BOM" }, { status: 404 });
  const existing = await prisma.purchaseItem.findMany({ where: { projectId } });
  const existingCodes = new Set(existing.map((item) => `${item.materialCode}-${item.materialName}`));
  const created = [];
  for (const item of bom.items) {
    const key = `${item.materialCode}-${item.standardMaterialName ?? item.originalMaterialName}`;
    if (existingCodes.has(key)) continue;
    const expected = new Date();
    expected.setDate(expected.getDate() + (item.purchaseCycleDays ?? 14));
    created.push(await prisma.purchaseItem.create({
      data: {
        projectId,
        bomItemId: item.id,
        materialName: item.standardMaterialName ?? item.originalMaterialName,
        materialCode: item.materialCode,
        specification: item.specification,
        quantity: item.quantity,
        unit: item.unit,
        latestPrice: item.latestPrice,
        expectedArrivalDate: expected,
        status: "pending",
        riskLevel: (item.purchaseCycleDays ?? 0) > 30 ? "high" : "medium",
        riskNote: item.errorMessage,
      },
    }));
  }
  return NextResponse.json({ created });
}
