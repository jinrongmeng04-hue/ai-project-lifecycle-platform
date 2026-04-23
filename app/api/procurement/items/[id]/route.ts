import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json();
  const item = await prisma.purchaseItem.update({
    where: { id },
    data: {
      supplier: body.supplier ?? undefined,
      expectedArrivalDate: body.expectedArrivalDate ? new Date(body.expectedArrivalDate) : undefined,
      actualArrivalDate: body.actualArrivalDate ? new Date(body.actualArrivalDate) : undefined,
      status: body.status ?? undefined,
    },
  });
  return NextResponse.json({ item });
}
