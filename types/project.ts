import { z } from "zod";

export const projectCreateSchema = z.object({
  projectName: z.string().min(2, "请输入项目名称"),
  customerName: z.string().min(2, "请输入客户名称"),
  projectManagerId: z.string().min(1, "请选择项目经理"),
  projectType: z.string().min(2, "请输入项目类型"),
  background: z.string().min(10, "项目背景至少 10 个字符"),
  objective: z.string().min(8, "项目目标至少 8 个字符"),
  scope: z.string().min(8, "项目范围至少 8 个字符"),
  startDate: z.string().min(1, "请选择开始时间"),
  endDate: z.string().min(1, "请选择计划结束时间"),
  budget: z.number().positive("预算必须大于 0"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  riskLevel: z.enum(["low", "medium", "high"]),
  opportunityId: z.string().optional(),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
