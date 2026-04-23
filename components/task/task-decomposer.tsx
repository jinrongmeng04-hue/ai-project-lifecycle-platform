"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { TaskDecomposeOutput } from "@/services/ai/taskDecomposer";

export function TaskDecomposer({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [output, setOutput] = useState<TaskDecomposeOutput | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function decompose() {
    setLoading(true);
    setMessage(null);
    const response = await fetch(`/api/projects/${projectId}/decompose-tasks`, { method: "POST" });
    setLoading(false);
    if (!response.ok) {
      setMessage("AI 拆解失败，请稍后重试。");
      return;
    }
    const data = (await response.json()) as { output: TaskDecomposeOutput; recordId: string };
    setOutput(data.output);
    setRecordId(data.recordId);
    setSelected(Object.fromEntries(data.output.tasks.map((task) => [task.title, true])));
  }

  async function importTasks() {
    if (!output) return;
    const tasks = output.tasks.filter((task) => selected[task.title]);
    setImporting(true);
    const response = await fetch(`/api/projects/${projectId}/import-tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tasks, recordId }),
    });
    setImporting(false);
    if (!response.ok) {
      setMessage("导入失败，请至少选择一个任务。");
      return;
    }
    setMessage(`已导入 ${tasks.length} 个正式任务。`);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={decompose} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
          AI 拆解任务
        </Button>
        <Button variant="secondary" onClick={importTasks} disabled={!output || importing}>
          <CheckCircle2 className="size-4" />
          {importing ? "导入中..." : "导入选中任务"}
        </Button>
      </div>
      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}
      {output ? (
        <div className="space-y-3">
          {output.tasks.map((task) => (
            <label key={task.title} className="flex gap-3 rounded-lg border border-slate-200 bg-white p-3">
              <input
                type="checkbox"
                className="mt-1 size-4"
                checked={Boolean(selected[task.title])}
                onChange={(event) => setSelected((prev) => ({ ...prev, [task.title]: event.target.checked }))}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-950">{task.title}</span>
                  <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{task.phase}</Badge>
                  <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{task.suggestedOwnerRole}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{task.description}</p>
                <p className="mt-1 text-xs text-slate-500">预计 {task.estimatedDays} 天 · 依赖：{task.dependencies.join(", ") || "无"}</p>
              </div>
            </label>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          请选择项目后点击 AI 拆解任务，系统会生成任务草案，导入前可勾选。
        </div>
      )}
    </div>
  );
}
