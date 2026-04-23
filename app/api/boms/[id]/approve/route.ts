import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const riskCount = await prisma.bomItem.count({ where: { bomId: id, riskFlag: true } });
  if (riskCount > 0) return NextResponse.json({ error: "存在风险/异常项，不能审核通过" }, { status: 409 });
  const bom = await prisma.bom.update({ where: { id }, data: { status: "approved", approvedById: user.id } });
  return NextResponse.json({ bom });
}
