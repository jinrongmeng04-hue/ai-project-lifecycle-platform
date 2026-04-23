import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";
import type { ProjectPlanningOutput } from "@/services/ai/projectPlanner";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as {
    recordId?: string;
    plan?: ProjectPlanningOutput;
    editedCharter?: string;
    editedObjective?: string;
    editedScope?: string;
  };

  if (!body.plan) {
    return NextResponse.json({ error: "缺少项目计划建议" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const objective = body.editedObjective?.trim() || body.plan.projectObjectives.join("\n");
  const scope = body.editedScope?.trim() || body.plan.projectScope.join("\n");
  const charter = body.editedCharter?.trim() || body.plan.projectCharter;

  const project = await prisma.project.update({
    where: { id },
    data: {
      objective,
      scope,
      background: charter,
    },
  });

  const record = await prisma.aiRecord.create({
    data: {
      module: "project_plan_adopted",
      relatedId: id,
      prompt: "人工编辑并采纳 AI 立项书/项目计划",
      input: JSON.stringify({ recordId: body.recordId, editedCharter: charter, editedObjective: objective, editedScope: scope }),
      output: JSON.stringify(body.plan),
      confirmed: true,
      confirmedById: user.id,
      confirmedAt: new Date(),
    },
  });

  if (body.recordId) {
    await confirmAiRecord(body.recordId, user.id);
  }

  return NextResponse.json({ project, record });
}
