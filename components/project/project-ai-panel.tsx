"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectPlanningOutput } from "@/services/ai/projectPlanner";

export function ProjectAiPanel({
  projectId,
  initialPlan,
}: {
  projectId: string;
  initialPlan: ProjectPlanningOutput | null;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState<ProjectPlanningOutput | null>(initialPlan);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [editedCharter, setEditedCharter] = useState(initialPlan?.projectCharter ?? "");
  const [editedObjective, setEditedObjective] = useState(initialPlan?.projectObjectives.join("\n") ?? "");
  const [editedScope, setEditedScope] = useState(initialPlan?.projectScope.join("\n") ?? "");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function generatePlan() {
    setLoading(true);
    setMessage(null);
    const response = await fetch(`/api/projects/${projectId}/plan`, { method: "POST" });
    setLoading(false);

    if (!response.ok) {
      setMessage("AI 项目规划失败，请稍后重试。");
      return;
    }

    const data = (await response.json()) as { plan: ProjectPlanningOutput; recordId: string };
    setPlan(data.plan);
    setRecordId(data.recordId);
    setEditedCharter(data.plan.projectCharter);
    setEditedObjective(data.plan.projectObjectives.join("\n"));
    setEditedScope(data.plan.projectScope.join("\n"));
    setMessage("AI 立项书和项目计划草案已生成，尚未写入项目。");
  }

  async function adoptPlan() {
    if (!plan) return;
    setSaving(true);
    setMessage(null);
    const response = await fetch(`/api/projects/${projectId}/adopt-plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, recordId, editedCharter, editedObjective, editedScope }),
    });
    setSaving(false);

    if (!response.ok) {
      setMessage("采纳失败，请检查项目是否仍可编辑。");
      return;
    }

    setMessage("已采纳 AI 立项建议，项目背景/目标/范围已按编辑内容更新。");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={generatePlan} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
          AI 生成立项书与计划
        </Button>
        <Button variant="secondary" onClick={adoptPlan} disabled={!plan || saving}>
          <CheckCircle2 className="size-4" />
          {saving ? "采纳中..." : "编辑后采纳"}
        </Button>
      </div>
      {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">{message}</p> : null}
      {plan ? (
        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">项目立项书</span>
            <Textarea value={editedCharter} onChange={(event) => setEditedCharter(event.target.value)} className="min-h-56" />
          </label>
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">项目目标</span>
              <Textarea value={editedObjective} onChange={(event) => setEditedObjective(event.target.value)} className="min-h-40" />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">项目范围</span>
              <Textarea value={editedScope} onChange={(event) => setEditedScope(event.target.value)} className="min-h-40" />
            </label>
          </div>
          <Section title="主要交付物" items={plan.deliverables} />
          <div>
            <h3 className="text-sm font-semibold text-slate-950">里程碑草案</h3>
            <div className="mt-3 space-y-3">
              {plan.milestones.map((milestone) => (
                <div key={milestone.name} className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-950">{milestone.name}</span>
                    <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{milestone.plannedDate}</Badge>
                    <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{milestone.ownerRole}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{milestone.description}</p>
                </div>
              ))}
            </div>
          </div>
          <Section title="资源需求" items={plan.resourcePlan} />
          <Section title="关键风险" items={plan.keyRisks} />
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            {plan.approvalSuggestion}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm leading-6 text-slate-500">
          生成后会展示项目立项书、目标、范围、交付物、里程碑、资源需求和关键风险。采纳前可编辑。
        </div>
      )}
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <p key={item} className="rounded-md bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-700">{item}</p>
        ))}
      </div>
    </div>
  );
}
