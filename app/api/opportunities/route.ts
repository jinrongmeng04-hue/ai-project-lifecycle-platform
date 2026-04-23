import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { opportunityCreateSchema } from "@/types/opportunity";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = opportunityCreateSchema.safeParse({
    ...json,
    estimatedBudget: Number(json.estimatedBudget),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = await getCurrentUser();
  const count = await prisma.opportunity.count();
  const opportunity = await prisma.opportunity.create({
    data: {
      opportunityNo: `OPP-2026-${String(count + 1).padStart(3, "0")}`,
      customerName: parsed.data.customerName,
      industry: parsed.data.industry,
      contactPerson: parsed.data.contactPerson,
      contactPhone: parsed.data.contactPhone,
      requirementText: parsed.data.requirementText,
      estimatedBudget: parsed.data.estimatedBudget,
      expectedDeliveryDate: new Date(parsed.data.expectedDeliveryDate),
      source: parsed.data.source,
      createdById: user.id,
    },
  });

  return NextResponse.json({ opportunity });
}
