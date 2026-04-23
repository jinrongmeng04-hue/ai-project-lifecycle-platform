"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CommissioningActions({ projectId, issueIds }: { projectId: string; issueIds: string[] }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  async function analyzeFirst() {
    const id = issueIds[0];
    if (!id) return;
    const res = await fetch(`/api/commissioning/issues/${id}/analyze`, { method: "POST" });
    const data = await res.json();
    setMessage(data.analysis?.issueSummary ?? "已生成 AI 故障分析。");
    router.refresh();
  }
  async function createTask() {
    const id = issueIds[0];
    if (!id) return;
    await fetch(`/api/commissioning/issues/${id}/create-task`, { method: "POST" });
    setMessage("已从首个调试问题生成解决任务。");
    router.refresh();
  }
  async function daily() {
    const res = await fetch("/api/commissioning/daily", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    const data = await res.json();
    setMessage(`${data.report?.title ?? "调试日报"} 已生成。`);
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button onClick={analyzeFirst}><Bot className="size-4" />AI 分析首个问题</Button>
        <Button variant="secondary" onClick={createTask}><Plus className="size-4" />生成解决任务</Button>
        <Button variant="secondary" onClick={daily}><FileText className="size-4" />生成调试日报</Button>
      </div>
      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}
    </div>
  );
}
