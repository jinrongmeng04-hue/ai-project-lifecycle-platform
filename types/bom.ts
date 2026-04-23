import { z } from "zod";

export const bomCreateSchema = z.object({
  projectId: z.string().min(1),
  version: z.string().min(1),
});

export const bomItemSchema = z.object({
  lineNo: z.number().int().positive(),
  originalMaterialName: z.string().min(0),
  standardMaterialName: z.string().optional(),
  materialCode: z.string().optional(),
  specification: z.string().min(0),
  brand: z.string().optional(),
  unit: z.string().min(0),
  quantity: z.number(),
  category: z.string().min(1),
  isStandardPart: z.boolean().default(false),
  isNewMaterial: z.boolean().default(false),
  substituteMaterial: z.string().optional(),
  latestPrice: z.number().optional(),
  purchaseCycleDays: z.number().int().optional(),
});

export type BomCreateInput = z.infer<typeof bomCreateSchema>;
export type BomItemInput = z.infer<typeof bomItemSchema>;
