"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DesignReviewOutput } from "@/services/ai/designReviewer";

export function DesignReviewPanel({
  documentId,
  initialReview,
}: {
  documentId: string;
  initialReview?: DesignReviewOutput | null;
}) {
  const router = useRouter();
  const [review, setReview] = useState<DesignReviewOutput | null>(initialReview ?? null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function runReview() {
    setLoading(true);
    setMessage(null);
    const response = await fetch(`/api/design-documents/${documentId}/review`, { method: "POST" });
    setLoading(false);
    if (!response.ok) {
      setMessage("AI 设计检查失败。");
      return;
    }
    const data = (await response.json()) as { review: DesignReviewOutput; recordId: string };
    setReview(data.review);
    setRecordId(data.recordId);
  }

  async function createTasks() {
    if (!review) return;
    setCreating(true);
    const response = await fetch(`/api/design-documents/${documentId}/create-review-tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review, recordId }),
    });
    setCreating(false);
    if (!response.ok) {
      setMessage("问题转任务失败。");
      return;
    }
    setMessage("已将设计检查问题转为项目任务。");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button onClick={runReview} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
          AI 设计检查
        </Button>
        <Button variant="secondary" onClick={createTasks} disabled={!review || creating}>
          <CheckCircle2 className="size-4" />
          {creating ? "转任务中..." : "问题一键转任务"}
        </Button>
      </div>
      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}
      {review ? (
        <div className="space-y-3 rounded-lg border border-cyan-100 bg-cyan-50 p-4">
          <Checklist title="安全防护缺口" items={review.missingSafetyRequirements} />
          <Checklist title="节拍要求缺口" items={review.missingCycleTimeRequirements} />
          <Checklist title="维护空间风险" items={review.maintenanceSpaceIssues} />
          <Checklist title="电气风险" items={review.electricalRisks} />
          <Checklist title="软件/接口风险" items={review.softwareRisks} />
          <Checklist title="需客户确认" items={review.customerConfirmationNeeded} />
          <Checklist title="评审问题建议" items={review.suggestedReviewQuestions} />
          <Checklist title="建议转任务" items={review.suggestedTasks.map((task) => `${task.title}：${task.description}`)} />
        </div>
      ) : (
        <p className="text-sm leading-6 text-slate-500">AI 检查结果会以评审清单展示，正式转任务前需人工点击确认。</p>
      )}
    </div>
  );
}

function Checklist({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase text-cyan-900">{title}</div>
      <div className="mt-2 space-y-1">
        {items.length ? items.map((item) => <p key={item} className="text-sm leading-6 text-slate-700">- {item}</p>) : <p className="text-sm text-slate-500">- 未发现明显问题</p>}
      </div>
    </div>
  );
}
