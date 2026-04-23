import { NextResponse } from "next/server";
import { reviewDesign } from "@/services/ai/designReviewer";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const document = await prisma.designDocument.findUnique({
    where: { id },
    include: { project: { include: { opportunity: true } } },
  });
  if (!document) return NextResponse.json({ error: "设计资料不存在" }, { status: 404 });

  const review = await reviewDesign({
    projectObjective: document.project.objective,
    projectScope: document.project.scope,
    documentType: document.docType,
    documentDescription: document.summary ?? document.title,
    customerRequirement: document.project.opportunity?.requirementText ?? document.project.background,
  });

  const record = await prisma.aiRecord.create({
    data: {
      module: "design_review",
      relatedId: document.id,
      prompt: "AI 设计检查 mock：安全、节拍、兼容、追溯、MES、维护空间和关键设计输入检查",
      input: JSON.stringify({
        objective: document.project.objective,
        scope: document.project.scope,
        docType: document.docType,
        description: document.summary,
      }),
      output: JSON.stringify(review),
    },
  });

  return NextResponse.json({ review, recordId: record.id });
}
