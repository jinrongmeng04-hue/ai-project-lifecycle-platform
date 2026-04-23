import { NextResponse } from "next/server";
import { decomposeTasks } from "@/services/ai/taskDecomposer";
import { prisma } from "@/lib/db";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { members: true },
  });
  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });

  const output = await decomposeTasks({
    projectObjective: project.objective,
    projectScope: project.scope,
    projectType: project.projectType,
    startDate: project.startDate,
    endDate: project.endDate,
    teamRoles: project.members.map((member) => member.role),
  });

  const record = await prisma.aiRecord.create({
    data: {
      module: "task_decomposition",
      relatedId: project.id,
      prompt: "AI 任务拆解 mock：生成自动化设备项目阶段和任务草案",
      input: JSON.stringify({ objective: project.objective, scope: project.scope, type: project.projectType }),
      output: JSON.stringify(output),
    },
  });

  return NextResponse.json({ output, recordId: record.id });
}
