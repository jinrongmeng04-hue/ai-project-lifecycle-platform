import { z } from "zod";

export const taskCreateSchema = z.object({
  projectId: z.string().min(1, "请选择项目"),
  title: z.string().min(2, "请输入任务标题"),
  description: z.string().min(2, "请输入任务描述"),
  ownerId: z.string().min(1, "请选择负责人"),
  department: z.string().min(1, "请输入部门"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["todo", "in_progress", "review", "done", "blocked"]),
  startDate: z.string().min(1, "请选择开始时间"),
  dueDate: z.string().min(1, "请选择截止时间"),
  progress: z.number().min(0).max(100),
  dependencies: z.string().optional(),
  aiSuggestion: z.string().optional(),
});

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
