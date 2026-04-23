import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { bomItemSchema } from "@/types/bom";

function normalize(body: Record<string, unknown>) {
  return {
    ...body,
    lineNo: Number(body.lineNo),
    quantity: Number(body.quantity),
    latestPrice: body.latestPrice === "" || body.latestPrice == null ? undefined : Number(body.latestPrice),
    purchaseCycleDays: body.purchaseCycleDays === "" || body.purchaseCycleDays == null ? undefined : Number(body.purchaseCycleDays),
    isStandardPart: Boolean(body.isStandardPart),
    isNewMaterial: Boolean(body.isNewMaterial),
  };
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = bomItemSchema.safeParse(normalize(await request.json()));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const item = await prisma.bomItem.create({
    data: {
      bomId: id,
      ...parsed.data,
      standardMaterialName: parsed.data.standardMaterialName || null,
      materialCode: parsed.data.materialCode || null,
      brand: parsed.data.brand || null,
      substituteMaterial: parsed.data.substituteMaterial || null,
      latestPrice: parsed.data.latestPrice ?? null,
      purchaseCycleDays: parsed.data.purchaseCycleDays ?? null,
    },
  });
  await prisma.bom.update({ where: { id }, data: { status: "draft" } });
  return NextResponse.json({ item });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const itemId = String(body.id ?? "");
  const parsed = bomItemSchema.partial().safeParse(normalize(body));
  if (!itemId || !parsed.success) return NextResponse.json({ error: "参数错误" }, { status: 400 });
  const item = await prisma.bomItem.update({
    where: { id: itemId },
    data: {
      ...parsed.data,
      standardMaterialName: parsed.data.standardMaterialName || undefined,
      materialCode: parsed.data.materialCode || undefined,
      brand: parsed.data.brand || undefined,
      substituteMaterial: parsed.data.substituteMaterial || undefined,
      latestPrice: parsed.data.latestPrice ?? undefined,
      purchaseCycleDays: parsed.data.purchaseCycleDays ?? undefined,
    },
  });
  return NextResponse.json({ item });
}
