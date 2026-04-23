import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bomCreateSchema } from "@/types/bom";

export async function POST(request: Request) {
  const parsed = bomCreateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const user = await getCurrentUser();
  const count = await prisma.bom.count();
  const bom = await prisma.bom.create({
    data: {
      bomNo: `BOM-2026-${String(count + 1).padStart(3, "0")}`,
      projectId: parsed.data.projectId,
      version: parsed.data.version,
      createdById: user.id,
    },
  });
  return NextResponse.json({ bom });
}
