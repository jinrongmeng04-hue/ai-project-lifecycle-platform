"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AcceptanceActions({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [docs, setDocs] = useState<unknown>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  async function generate() {
    const res = await fetch("/api/acceptance/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    const data = await res.json();
    setDocs(data.docs); setRecordId(data.recordId); setMessage(data.docs?.deliverySummary ?? "已生成验收文档。");
  }
  async function importItems() {
    await fetch("/api/acceptance/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId, docs, recordId }) });
    setMessage("已人工确认导入 AI 验收项。"); router.refresh();
  }
  async function rectification() {
    await fetch("/api/acceptance/rectification-tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    setMessage("已根据未通过项生成整改任务。"); router.refresh();
  }
  return <div className="space-y-3"><div className="flex flex-wrap gap-3"><Button onClick={generate}><Bot className="size-4" />AI 生成 FAT/SAT</Button><Button variant="secondary" onClick={importItems} disabled={!docs}><CheckCircle2 className="size-4" />确认导入验收项</Button><Button variant="secondary" onClick={rectification}><Wrench className="size-4" />生成整改任务</Button></div>{message ? <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">{message}</p> : null}</div>;
}
