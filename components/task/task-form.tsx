"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { taskCreateSchema, type TaskCreateInput } from "@/types/task";

export type TaskFormOptions = {
  projects: { id: string; projectName: string }[];
  users: { id: string; name: string; department: string }[];
};

export function TaskForm({
  options,
  defaultProjectId,
  onCreated,
}: {
  options: TaskFormOptions;
  defaultProjectId?: string;
  onCreated?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TaskCreateInput>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues: {
      projectId: defaultProjectId || options.projects[0]?.id || "",
      ownerId: options.users[0]?.id || "",
      department: options.users[0]?.department || "项目管理部",
      priority: "medium",
      status: "todo",
      progress: 0,
      startDate: "2026-04-19",
      dueDate: "2026-04-26",
    },
  });

  async function onSubmit(values: TaskCreateInput) {
    setError(null);
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError("创建任务失败，请检查字段。");
      return;
    }
    reset();
    setOpen(false);
    onCreated?.();
    router.refresh();
  }

  if (!open) {
    return <Button onClick={() => setOpen(true)}>新建任务</Button>;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 lg:grid-cols-2">
        <Field label="项目" error={errors.projectId?.message}>
          <Select {...register("projectId")}>
            {options.projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
          </Select>
        </Field>
        <Field label="负责人" error={errors.ownerId?.message}>
          <Select
            {...register("ownerId")}
            onChange={(event) => {
              const user = options.users.find((item) => item.id === event.target.value);
              setValue("ownerId", event.target.value);
              if (user) setValue("department", user.department);
            }}
          >
            {options.users.map((user) => <option key={user.id} value={user.id}>{user.name} · {user.department}</option>)}
          </Select>
        </Field>
        <Field label="标题" error={errors.title?.message}>
          <Input {...register("title")} />
        </Field>
        <Field label="部门" error={errors.department?.message}>
          <Input {...register("department")} />
        </Field>
        <Field label="优先级" error={errors.priority?.message}>
          <Select {...register("priority")}>
            <option value="low">低</option>
            <option value="medium">中</option>
            <option value="high">高</option>
            <option value="urgent">紧急</option>
          </Select>
        </Field>
        <Field label="状态" error={errors.status?.message}>
          <Select {...register("status")}>
            <option value="todo">待处理</option>
            <option value="in_progress">进行中</option>
            <option value="review">待审核</option>
            <option value="done">已完成</option>
            <option value="blocked">阻塞</option>
          </Select>
        </Field>
        <Field label="开始时间" error={errors.startDate?.message}>
          <Input type="date" {...register("startDate")} />
        </Field>
        <Field label="截止时间" error={errors.dueDate?.message}>
          <Input type="date" {...register("dueDate")} />
        </Field>
        <Field label="进度" error={errors.progress?.message}>
          <Input type="number" min="0" max="100" {...register("progress", { valueAsNumber: true })} />
        </Field>
        <Field label="依赖" error={errors.dependencies?.message}>
          <Input {...register("dependencies")} />
        </Field>
        <div className="lg:col-span-2">
          <Field label="描述" error={errors.description?.message}>
            <Textarea {...register("description")} />
          </Field>
        </div>
        {error ? <p className="text-sm text-rose-600 lg:col-span-2">{error}</p> : null}
        <div className="flex justify-end gap-3 lg:col-span-2">
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>取消</Button>
          <Button type="submit">保存任务</Button>
        </div>
      </form>
    </div>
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
