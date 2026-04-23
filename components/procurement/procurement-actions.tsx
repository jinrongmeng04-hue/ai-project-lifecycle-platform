"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProcurementActions({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [report, setReport] = useState<string | null>(null);
  async function generate() {
    await fetch("/api/procurement/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    router.refresh();
  }
  async function analyze() {
    const response = await fetch("/api/procurement/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId }) });
    const data = await response.json();
    setReport(data.report?.summary ?? "已生成 AI 采购风险报告。");
    router.refresh();
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button onClick={generate}><PackagePlus className="size-4" />根据 BOM 生成采购项</Button>
        <Button variant="secondary" onClick={analyze}><Bot className="size-4" />AI 采购风险报告</Button>
      </div>
      {report ? <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{report}</p> : null}
    </div>
  );
}
