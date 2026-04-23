"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RetrospectiveActions({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  async function generate() {
    const res = await fetch("/api/retrospectives/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    const data = await res.json();
    setReport(data.report); setRecordId(data.recordId); setMessage(data.report?.projectOverview ?? "已生成复盘报告。");
  }
  async function save() {
    await fetch("/api/retrospectives/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId, report, recordId, knowledgeBaseMarked: true }) });
    setMessage("已保存复盘，并标记沉淀为知识库。"); router.refresh();
  }
  return <div className="space-y-3"><div className="flex flex-wrap gap-3"><Button onClick={generate}><Bot className="size-4" />AI 生成复盘报告</Button><Button variant="secondary" onClick={save} disabled={!report}><Save className="size-4" />保存并沉淀知识库</Button></div>{message ? <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">{message}</p> : null}</div>;
}
