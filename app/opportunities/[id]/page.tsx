import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OpportunityAiPanel } from "@/components/opportunity/opportunity-ai-panel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { opportunityStatusLabels, statusTone } from "@/lib/constants";
import type { OpportunityAnalysisOutput } from "@/services/ai/opportunityAnalyzer";

export const dynamic = "force-dynamic";

function parseAnalysis(output: string | null | undefined): OpportunityAnalysisOutput | null {
  if (!output) return null;
  try {
    return JSON.parse(output) as OpportunityAnalysisOutput;
  } catch {
    return null;
  }
}

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      createdBy: true,
      project: true,
    },
  });

  if (!opportunity) notFound();

  const latestRecord = await prisma.aiRecord.findFirst({
    where: { module: "opportunity", relatedId: opportunity.id },
    orderBy: { createdAt: "desc" },
  });
  const latestAnalysis = parseAnalysis(latestRecord?.output);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/opportunities" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700">
            <ArrowLeft className="size-4" />
            返回商机列表
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-950">{opportunity.customerName}</h1>
            <Badge className={statusTone[opportunity.status] ?? "bg-slate-50 text-slate-700 ring-slate-200"}>
              {opportunityStatusLabels[opportunity.status]}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-slate-500">{opportunity.opportunityNo} · {opportunity.industry} · 创建人：{opportunity.createdBy.name}</p>
        </div>
        {opportunity.project ? (
          <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">已关联项目 {opportunity.project.projectNo}</Badge>
        ) : (
          <Link href={`/projects/new?opportunityId=${opportunity.id}`} className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
            从商机创建项目
          </Link>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="客户信息" description="销售录入的商机基础资料" />
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Info label="客户名称" value={opportunity.customerName} />
              <Info label="行业" value={opportunity.industry} />
              <Info label="联系人" value={opportunity.contactPerson} />
              <Info label="联系电话" value={opportunity.contactPhone} />
              <Info label="预计预算" value={formatCurrency(opportunity.estimatedBudget)} />
              <Info label="预计交期" value={formatDate(opportunity.expectedDeliveryDate)} />
              <Info label="来源" value={opportunity.source} />
              <Info label="AI 评分" value={opportunity.aiScore?.toString() ?? "未采纳"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="需求文本" description="AI 分析会读取该文本中的复杂度、接口和交期风险关键词。" />
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{opportunity.requirementText}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="已采纳 AI 结果" description="只有点击采纳后，这里才会更新。" />
            <CardContent className="space-y-4">
              <Info label="AI 摘要" value={opportunity.aiSummary ?? "尚未采纳"} />
              <Info label="AI 风险" value={opportunity.aiRisk ?? "尚未采纳"} />
              <Info label="跟进建议" value={opportunity.aiSuggestion ?? "尚未采纳"} />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader title="AI 商机分析" description="mock AI 生成结构化建议；采纳和转项目均为人工动作。" />
          <CardContent>
            <OpportunityAiPanel
              opportunityId={opportunity.id}
              initialAnalysis={latestAnalysis}
              canConvert={opportunity.status === "qualified" || Boolean(opportunity.aiScore && opportunity.aiScore >= 60)}
              hasProject={Boolean(opportunity.project)}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-1 text-sm leading-6 text-slate-800">{value}</div>
    </div>
  );
}
