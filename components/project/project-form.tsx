"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { projectCreateSchema, type ProjectCreateInput } from "@/types/project";

type UserOption = { id: string; name: string };
type OpportunityOption = {
  id: string;
  customerName: string;
  industry: string;
  requirementText: string;
  estimatedBudget: number;
  expectedDeliveryDate: string;
};

export function ProjectForm({
  managers,
  opportunities,
}: {
  managers: UserOption[];
  opportunities: OpportunityOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialOpportunityId = searchParams.get("opportunityId") ?? "";
  const initialOpportunity = opportunities.find((item) => item.id === initialOpportunityId);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProjectCreateInput>({
    resolver: zodResolver(projectCreateSchema),
    defaultValues: {
      projectName: initialOpportunity ? `${initialOpportunity.customerName} 自动化集成项目` : "",
      customerName: initialOpportunity?.customerName ?? "",
      projectType: initialOpportunity?.industry ?? "",
      background: initialOpportunity?.requirementText ?? "",
      objective: "完成项目全生命周期交付，确保设计、BOM、采购、调试和验收闭环。",
      scope: "项目立项、研发设计、BOM 输出、采购跟进、现场调试、交付验收和项目复盘。",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: initialOpportunity?.expectedDeliveryDate.slice(0, 10) ?? "",
      budget: initialOpportunity?.estimatedBudget ?? 800000,
      priority: "medium",
      riskLevel: "medium",
      projectManagerId: managers[0]?.id ?? "",
      opportunityId: initialOpportunityId,
    },
  });

  const [selectedOpportunityId, setSelectedOpportunityId] = useState(initialOpportunityId);

  function applyOpportunity(id: string) {
    const opportunity = opportunities.find((item) => item.id === id);
    setSelectedOpportunityId(id);
    setValue("opportunityId", id);
    if (!opportunity) return;
    setValue("projectName", `${opportunity.customerName} 自动化集成项目`);
    setValue("customerName", opportunity.customerName);
    setValue("projectType", opportunity.industry);
    setValue("background", opportunity.requirementText);
    setValue("budget", opportunity.estimatedBudget);
    setValue("endDate", opportunity.expectedDeliveryDate.slice(0, 10));
  }

  async function onSubmit(values: ProjectCreateInput) {
    setSubmitting(true);
    setError(null);
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSubmitting(false);

    if (!response.ok) {
      setError("创建项目失败，请检查项目名称、经理、预算和日期。");
      return;
    }

    const data = (await response.json()) as { project: { id: string } };
    router.push(`/projects/${data.project.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5 lg:grid-cols-2">
      <Field label="来源商机" error={errors.opportunityId?.message}>
        <Select value={selectedOpportunityId ?? ""} onChange={(event) => applyOpportunity(event.target.value)}>
          <option value="">不关联商机，直接新建项目</option>
          {opportunities.map((item) => (
            <option key={item.id} value={item.id}>
              {item.customerName} · {item.industry}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="项目经理" error={errors.projectManagerId?.message}>
        <Select {...register("projectManagerId")}>
          {managers.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="项目名称" error={errors.projectName?.message}>
        <Input {...register("projectName")} />
      </Field>
      <Field label="客户名称" error={errors.customerName?.message}>
        <Input {...register("customerName")} />
      </Field>
      <Field label="项目类型" error={errors.projectType?.message}>
        <Input {...register("projectType")} placeholder="视觉检测、非标装配、老线升级" />
      </Field>
      <Field label="预算" error={errors.budget?.message}>
        <Input type="number" min="0" step="1000" {...register("budget", { valueAsNumber: true })} />
      </Field>
      <Field label="开始时间" error={errors.startDate?.message}>
        <Input type="date" {...register("startDate")} />
      </Field>
      <Field label="计划结束时间" error={errors.endDate?.message}>
        <Input type="date" {...register("endDate")} />
      </Field>
      <Field label="优先级" error={errors.priority?.message}>
        <Select {...register("priority")}>
          <option value="low">低</option>
          <option value="medium">中</option>
          <option value="high">高</option>
          <option value="urgent">紧急</option>
        </Select>
      </Field>
      <Field label="风险等级" error={errors.riskLevel?.message}>
        <Select {...register("riskLevel")}>
          <option value="low">低</option>
          <option value="medium">中</option>
          <option value="high">高</option>
        </Select>
      </Field>
      <div className="lg:col-span-2">
        <Field label="项目背景" error={errors.background?.message}>
          <Textarea {...register("background")} />
        </Field>
      </div>
      <div className="lg:col-span-2">
        <Field label="项目目标" error={errors.objective?.message}>
          <Textarea {...register("objective")} />
        </Field>
      </div>
      <div className="lg:col-span-2">
        <Field label="项目范围" error={errors.scope?.message}>
          <Textarea {...register("scope")} />
        </Field>
      </div>
      {error ? <p className="text-sm text-rose-600 lg:col-span-2">{error}</p> : null}
      <div className="flex justify-end gap-3 lg:col-span-2">
        <Button type="button" variant="secondary" onClick={() => router.push("/projects")}>返回</Button>
        <Button type="submit" disabled={submitting}>{submitting ? "创建中..." : "创建项目"}</Button>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}
