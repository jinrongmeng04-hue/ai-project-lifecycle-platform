import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmAiRecord } from "@/lib/ai-records";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const user = await getCurrentUser();
  const report = body.report ?? {};
  const retrospective = await prisma.retrospective.upsert({
    where: { projectId: body.projectId },
    create: {
      projectId: body.projectId,
      summary: report.projectOverview ?? body.editedSummary ?? "项目复盘",
      goalAchievement: report.goalAchievement,
      scheduleAnalysis: report.scheduleDeviation,
      costAnalysis: report.costDeviation,
      qualityIssues: report.qualityIssues,
      keyRisks: report.procurementIssues,
      wins: (report.reusableExperience ?? []).join("\n") || "待补充",
      problems: `${report.procurementIssues ?? ""}\n${report.commissioningIssuesSummary ?? ""}`,
      improvements: (report.improvementActions ?? []).join("\n") || "待补充",
      knowledgeNotes: (report.lessonsLearned ?? []).join("\n") || "待补充",
      aiSummary: JSON.stringify(report),
      knowledgeBaseMarked: Boolean(body.knowledgeBaseMarked),
    },
    update: {
      summary: report.projectOverview ?? body.editedSummary ?? undefined,
      goalAchievement: report.goalAchievement,
      scheduleAnalysis: report.scheduleDeviation,
      costAnalysis: report.costDeviation,
      qualityIssues: report.qualityIssues,
      keyRisks: report.procurementIssues,
      improvements: (report.improvementActions ?? []).join("\n"),
      knowledgeNotes: (report.lessonsLearned ?? []).join("\n"),
      aiSummary: JSON.stringify(report),
      knowledgeBaseMarked: Boolean(body.knowledgeBaseMarked),
    },
  });
  if (body.recordId) await confirmAiRecord(body.recordId, user.id);
  return NextResponse.json({ retrospective });
}
