"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { designDocumentCreateSchema, type DesignDocumentCreateInput } from "@/types/design";

export function DesignDocumentForm({
  projects,
  defaultProjectId,
}: {
  projects: { id: string; projectName: string }[];
  defaultProjectId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<DesignDocumentCreateInput>({
    resolver: zodResolver(designDocumentCreateSchema),
    defaultValues: {
      projectId: defaultProjectId || projects[0]?.id || "",
      docType: "mechanical",
      version: "V1.0",
      fileUrl: "/mock/docs/design-file.pdf",
    },
  });

  async function onSubmit(values: DesignDocumentCreateInput) {
    setError(null);
    const response = await fetch("/api/design-documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError("上传设计资料记录失败。");
      return;
    }
    reset();
    setOpen(false);
    router.refresh();
  }

  if (!open) return <Button onClick={() => setOpen(true)}>上传设计资料记录</Button>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 lg:grid-cols-2">
      <Field label="项目" error={errors.projectId?.message}>
        <Select {...register("projectId")}>{projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}</Select>
      </Field>
      <Field label="文件类型" error={errors.docType?.message}>
        <Select {...register("docType")}>
          <option value="mechanical">机械设计</option>
          <option value="electrical">电气设计</option>
          <option value="software">软件设计</option>
          <option value="process">工艺流程</option>
          <option value="review">设计评审</option>
        </Select>
      </Field>
      <Field label="文件名" error={errors.title?.message}><Input {...register("title")} /></Field>
      <Field label="版本" error={errors.version?.message}><Input {...register("version")} /></Field>
      <div className="lg:col-span-2">
        <Field label="文件路径或链接" error={errors.fileUrl?.message}><Input {...register("fileUrl")} /></Field>
      </div>
      <div className="lg:col-span-2">
        <Field label="资料说明" error={errors.summary?.message}><Textarea {...register("summary")} /></Field>
      </div>
      {error ? <p className="text-sm text-rose-600 lg:col-span-2">{error}</p> : null}
      <div className="flex justify-end gap-3 lg:col-span-2">
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>取消</Button>
        <Button type="submit">保存记录</Button>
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
