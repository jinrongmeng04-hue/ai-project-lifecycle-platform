import { z } from "zod";

export const opportunityCreateSchema = z.object({
  customerName: z.string().min(2, "客户名称至少 2 个字符"),
  industry: z.string().min(2, "请输入行业"),
  contactPerson: z.string().min(2, "请输入联系人"),
  contactPhone: z.string().min(6, "请输入联系电话"),
  requirementText: z.string().min(10, "需求文本至少 10 个字符"),
  estimatedBudget: z.number().positive("预计预算必须大于 0"),
  expectedDeliveryDate: z.string().min(1, "请选择预计交期"),
  source: z.string().min(2, "请输入来源"),
});

export type OpportunityCreateInput = z.infer<typeof opportunityCreateSchema>;
