"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { OpportunityAnalysisOutput } from "@/services/ai/opportunityAnalyzer";

type Props = {
  opportunityId: string;
  initialAnalysis?: OpportunityAnalysisOutput | null;
  canConvert: boolean;
  hasProject: boolean;
};

export function OpportunityAiPanel({ opportunityId, initialAnalysis, canConvert, hasProject }: Props) {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<OpportunityAnalysisOutput | null>(initialAnalysis ?? null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [adopting, setAdopting] = useState(false);
  const [converting, setConverting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function analyze() {
    setLoading(true);
    setMessage(null);
    const response = await fetch(`/api/opportunities/${opportunityId}/analyze`, { method: "POST" });
    setLoading(false);

    if (!response.ok) {
      setMessage("AI 分析失败，请稍后重试。");
      return;
    }

    const data = (await response.json()) as { analysis: OpportunityAnalysisOutput; recordId: string };
    setAnalysis(data.analysis);
    setRecordId(data.recordId);
    setMessage("AI 建议已生成，尚未写入商机字段。");
  }

  async function adopt() {
    if (!analysis) return;
    setAdopting(true);
    setMessage(null);
    const response = await fetch(`/api/opportunities/${opportunityId}/adopt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysis, recordId }),
    });
    setAdopting(false);

    if (!response.ok) {
      setMessage("采纳失败，请确认商机仍可编辑。");
      return;
    }

    setMessage("已采纳 AI 分析结果，商机 AI 字段已更新。");
    router.refresh();
  }

  async function convert() {
    setConverting(true);
    setMessage(null);
    const response = await fetch(`/api/opportunities/${opportunityId}/convert`, { method: "POST" });
    setConverting(false);

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setMessage(data.error ?? "转项目失败，请稍后重试。");
      return;
    }

    setMessage("已人工确认转项目，正在刷新项目数据。");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={analyze} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
          AI 分析商机
        </Button>
        <Button variant="secondary" onClick={adopt} disabled={!analysis || adopting}>
          <CheckCircle2 className="size-4" />
          {adopting ? "采纳中..." : "采纳分析结果"}
        </Button>
        <Button variant="secondary" onClick={convert} disabled={!canConvert || hasProject || converting}>
          <Send className="size-4" />
          {hasProject ? "已转项目" : converting ? "转换中..." : "人工转为项目"}
        </Button>
      </div>

      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}

      {analysis ? (
        <div className="space-y-3 rounded-lg border border-cyan-100 bg-cyan-50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white text-cyan-700 ring-cyan-200">AI 评分 {analysis.aiScore}</Badge>
            <Badge className="bg-white text-slate-700 ring-slate-200">风险 {analysis.riskLevel}</Badge>
            <Badge className={analysis.shouldCreateProject ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}>
              {analysis.shouldCreateProject ? "建议立项" : "暂不建议立项"}
            </Badge>
          </div>
          <Info title="需求摘要" content={analysis.requirementSummary} />
          <Info title="可行性" content={analysis.feasibility} />
          <Info title="预算合理性" content={analysis.budgetReasonability} />
          <Info title="交付风险" content={analysis.deliveryRisk} />
          <Info title="相似案例建议" content={analysis.similarCaseSuggestion} />
          <Info title="下一步建议" content={analysis.nextActionSuggestion} />
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm leading-6 text-slate-500">
          点击“AI 分析商机”后，mock AI 会根据需求关键词、预算和交期生成结构化建议。建议不会自动改写正式业务数据。
        </div>
      )}
    </div>
  );
}

function Info({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase text-cyan-900">{title}</div>
      <p className="mt-1 text-sm leading-6 text-slate-700">{content}</p>
    </div>
  );
}
