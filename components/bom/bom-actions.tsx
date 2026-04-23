"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Loader2, Send, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BomAnalysisOutput } from "@/services/ai/bomAnalyzer";

export function BomActions({ bomId, canPush }: { bomId: string; canPush: boolean }) {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<BomAnalysisOutput | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [materials, setMaterials] = useState<Array<{ materialCode: string; materialName: string }>>([]);

  async function analyze() {
    setLoading(true);
    const response = await fetch(`/api/boms/${bomId}/analyze`, { method: "POST" });
    setLoading(false);
    const data = (await response.json()) as { analysis: BomAnalysisOutput; recordId: string };
    setAnalysis(data.analysis);
    setRecordId(data.recordId);
    setMessage("AI BOM 分析已生成，尚未覆盖正式明细。");
    router.refresh();
  }
  async function adopt() {
    if (!analysis) return;
    await fetch(`/api/boms/${bomId}/adopt-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysis, recordId }),
    });
    setMessage("已采纳 AI 建议，BOM 明细已更新。");
    router.refresh();
  }
  async function approve() {
    const response = await fetch(`/api/boms/${bomId}/approve`, { method: "POST" });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? "BOM 已审核通过。" : data.error ?? "审核失败。");
    router.refresh();
  }
  async function pushErp() {
    const response = await fetch(`/api/boms/${bomId}/push-erp`, { method: "POST" });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? `已推送 ERP：${data.erpBillNo}` : data.error ?? "推送失败。");
    router.refresh();
  }
  async function searchMaterial() {
    const response = await fetch(`/api/erp/materials?keyword=${encodeURIComponent(keyword)}`);
    const data = (await response.json()) as { items: Array<{ materialCode: string; materialName: string }> };
    setMaterials(data.items);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={analyze} disabled={loading}>{loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}AI BOM 分析</Button>
        <Button variant="secondary" onClick={adopt} disabled={!analysis}><CheckCircle2 className="size-4" />采纳 AI 建议</Button>
        <Button variant="secondary" onClick={approve}>BOM 审核通过</Button>
        <Button variant="secondary" onClick={pushErp} disabled={!canPush}><Send className="size-4" />推送金蝶云 ERP</Button>
      </div>
      <div className="flex max-w-xl gap-2">
        <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="查询 ERP 物料，如 西门子 PLC" />
        <Button variant="secondary" onClick={searchMaterial}><Search className="size-4" />查询 ERP 物料</Button>
      </div>
      {materials.length ? <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{materials.map((item) => <p key={item.materialCode}>{item.materialCode} · {item.materialName}</p>)}</div> : null}
      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}
      {analysis ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel title="异常项" items={analysis.errorItems.map((item) => `第 ${item.lineNo} 行：${item.message}`)} />
          <Panel title="编码建议" items={analysis.materialCodeSuggestions.map((item) => `第 ${item.lineNo} 行：${item.suggestion ?? "未匹配"}，${item.reason}`)} />
          <Panel title="重复风险" items={analysis.duplicateWarnings} />
          <Panel title="长周期风险" items={analysis.longCycleWarnings} />
          <Panel title="价格风险" items={analysis.priceWarnings} />
          <Panel title="替代料建议" items={analysis.substituteSuggestions.map((item) => item.suggestion)} />
          <div className="rounded-lg border border-slate-200 p-3 text-sm lg:col-span-2">
            预估总成本：<span className="font-semibold">{analysis.estimatedTotalCost.toLocaleString("zh-CN")} 元</span> · {analysis.canSubmitReview ? "可提交审核" : "需处理异常后再提交审核"}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Panel({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="text-sm font-semibold text-slate-950">{title}</div>
      <div className="mt-2 space-y-1 text-sm leading-6 text-slate-600">
        {items.length ? items.map((item) => <p key={item}>- {item}</p>) : <p>- 无</p>}
      </div>
    </div>
  );
}
