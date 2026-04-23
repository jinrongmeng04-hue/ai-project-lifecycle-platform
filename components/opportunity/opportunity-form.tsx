"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { opportunityCreateSchema, type OpportunityCreateInput } from "@/types/opportunity";

export function OpportunityForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OpportunityCreateInput>({
    resolver: zodResolver(opportunityCreateSchema),
    defaultValues: {
      source: "销售录入",
      estimatedBudget: 800000,
    },
  });

  async function onSubmit(values: OpportunityCreateInput) {
    setSubmitting(true);
    setError(null);
    const response = await fetch("/api/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSubmitting(false);

    if (!response.ok) {
      setError("创建商机失败，请检查表单内容。");
      return;
    }

    const data = (await response.json()) as { opportunity: { id: string } };
    router.push(`/opportunities/${data.opportunity.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5 lg:grid-cols-2">
      <Field label="客户名称" error={errors.customerName?.message}>
        <Input {...register("customerName")} placeholder="例如：华东新能源科技" />
      </Field>
      <Field label="行业" error={errors.industry?.message}>
        <Input {...register("industry")} placeholder="例如：新能源电池" />
      </Field>
      <Field label="联系人" error={errors.contactPerson?.message}>
        <Input {...register("contactPerson")} />
      </Field>
      <Field label="联系电话" error={errors.contactPhone?.message}>
        <Input {...register("contactPhone")} />
      </Field>
      <Field label="预计预算" error={errors.estimatedBudget?.message}>
        <Input type="number" min="0" step="1000" {...register("estimatedBudget", { valueAsNumber: true })} />
      </Field>
      <Field label="预计交期" error={errors.expectedDeliveryDate?.message}>
        <Input type="date" {...register("expectedDeliveryDate")} />
      </Field>
      <Field label="来源" error={errors.source?.message}>
        <Input {...register("source")} placeholder="例如：展会线索、老客户转介绍" />
      </Field>
      <div className="lg:col-span-2">
        <Field label="需求文本" error={errors.requirementText?.message}>
          <Textarea {...register("requirementText")} placeholder="描述设备需求、节拍、接口、交期、预算约束和现场条件。" />
        </Field>
      </div>
      {error ? <p className="text-sm text-rose-600 lg:col-span-2">{error}</p> : null}
      <div className="flex justify-end gap-3 lg:col-span-2">
        <Button type="button" variant="secondary" onClick={() => router.push("/opportunities")}>
          返回
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "创建中..." : "创建商机"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}
