import { z } from "zod";

export const designDocumentCreateSchema = z.object({
  projectId: z.string().min(1, "请选择项目"),
  title: z.string().min(2, "请输入文件名"),
  docType: z.enum(["mechanical", "electrical", "software", "process", "review"]),
  version: z.string().min(1, "请输入版本"),
  fileUrl: z.string().min(1, "请输入文件路径或链接"),
  summary: z.string().min(5, "请输入资料说明"),
});

export type DesignDocumentCreateInput = z.infer<typeof designDocumentCreateSchema>;
