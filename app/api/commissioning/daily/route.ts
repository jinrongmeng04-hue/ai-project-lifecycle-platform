import { NextResponse } from "next/server";
import { createAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const { projectId } = (await request.json()) as { projectId: string };
  const project = await prisma.project.findUnique({ where: { id: projectId }, include: { commissioningIssues: true } });
  if (!project) return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  const report = {
    title: `${project.projectName} 调试日报`,
    openIssues: project.commissioningIssues.filter((issue) => issue.status !== "closed").map((issue) => issue.title),
    closedIssues: project.commissioningIssues.filter((issue) => issue.status === "closed").map((issue) => issue.title),
    nextPlan: ["优先关闭高严重度问题", "同步客户现场风险", "更新验收问题清单"],
  };
  const record = await createAiRecord({ module: "commissioning_daily", relatedId: project.id, prompt: "生成调试日报 mock", input: { projectId }, output: report });
  return NextResponse.json({ report, recordId: record.id });
}
