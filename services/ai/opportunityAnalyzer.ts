import { clamp } from "@/lib/utils";

export type OpportunityAnalysisInput = {
  customerName: string;
  industry: string;
  requirementText: string;
  estimatedBudget: number;
  expectedDeliveryDate: string | Date;
};

export type OpportunityAnalysisOutput = {
  requirementSummary: string;
  feasibility: string;
  budgetReasonability: string;
  deliveryRisk: string;
  similarCaseSuggestion: string;
  aiScore: number;
  riskLevel: "low" | "medium" | "high";
  shouldCreateProject: boolean;
  nextActionSuggestion: string;
};

const riskKeywords = ["交期紧", "非标", "兼容多产品", "MES 对接", "mes 对接", "多产品", "现场窗口"];
const complexKeywords = ["非标", "兼容", "MES", "mes", "视觉", "机器人", "上位机", "PLC", "验证"];

export async function analyzeOpportunity(input: OpportunityAnalysisInput): Promise<OpportunityAnalysisOutput> {
  const requirement = input.requirementText;
  const matchedRisks = riskKeywords.filter((keyword) => requirement.includes(keyword));
  const complexity = complexKeywords.filter((keyword) => requirement.includes(keyword)).length;
  const deliveryDays = Math.ceil((new Date(input.expectedDeliveryDate).getTime() - Date.now()) / 86400000);
  const budgetRisk = input.estimatedBudget < 800000 && complexity >= 2;
  const deliveryRisk = deliveryDays < 45 || matchedRisks.includes("交期紧") || matchedRisks.includes("现场窗口");

  let riskLevel: OpportunityAnalysisOutput["riskLevel"] = "low";
  if (matchedRisks.length >= 2 || budgetRisk || deliveryRisk) riskLevel = "medium";
  if (matchedRisks.length >= 3 || (budgetRisk && deliveryRisk)) riskLevel = "high";

  const penalty = matchedRisks.length * 7 + (budgetRisk ? 12 : 0) + (deliveryRisk ? 10 : 0);
  const aiScore = clamp(88 - penalty + Math.min(input.estimatedBudget / 300000, 8), 35, 96);

  return {
    requirementSummary: `${input.customerName} 的${input.industry}项目需求包含：${requirement.slice(0, 80)}${requirement.length > 80 ? "..." : ""}`,
    feasibility:
      riskLevel === "high"
        ? "技术可行，但需要先冻结接口、样件和验收口径。"
        : "整体可行，可进入方案细化和成本评估。",
    budgetReasonability: budgetRisk
      ? "预算偏低，且需求包含非标或多系统集成，建议拆分一期范围或补充预算。"
      : "预算与当前需求复杂度基本匹配，仍需在方案阶段复核关键件成本。",
    deliveryRisk: deliveryRisk
      ? `交付风险偏高，预计交期剩余 ${Math.max(deliveryDays, 0)} 天，建议提前锁定长周期物料和现场窗口。`
      : "交期相对可控，建议保持周度里程碑检查。",
    similarCaseSuggestion: "可参考历史 CCD 检测线、老线升级和非标装配项目的接口冻结、BOM 校验、验收资料模板。",
    aiScore: Math.round(aiScore),
    riskLevel,
    shouldCreateProject: aiScore >= 60,
    nextActionSuggestion:
      riskLevel === "high"
        ? "组织销售、项目经理、研发、电气和采购进行预立项评审，确认范围、预算、交期和关键风险。"
        : "建议进入立项准备，补充客户样件、现场节拍、接口清单和初步 BOM。",
  };
}
