export type BomAnalysisItem = {
  id: string;
  lineNo: number;
  originalMaterialName: string;
  standardMaterialName: string | null;
  materialCode: string | null;
  specification: string;
  brand: string | null;
  unit: string;
  quantity: number;
  category: string;
  isStandardPart: boolean;
  isNewMaterial: boolean;
  substituteMaterial: string | null;
  latestPrice: number | null;
  purchaseCycleDays: number | null;
};

export type BomAnalysisOutput = {
  normalizedItems: Array<{ id: string; standardMaterialName: string; materialCode: string | null; riskFlag: boolean; errorMessage: string | null }>;
  errorItems: Array<{ id: string; lineNo: number; message: string }>;
  materialCodeSuggestions: Array<{ id: string; lineNo: number; suggestion: string | null; reason: string }>;
  duplicateWarnings: string[];
  longCycleWarnings: string[];
  priceWarnings: string[];
  substituteSuggestions: Array<{ id: string; suggestion: string }>;
  estimatedTotalCost: number;
  canSubmitReview: boolean;
};

const codeRules: Array<[RegExp, string, string]> = [
  [/西门子.*PLC|PLC.*西门子/i, "SIEMENS-PLC-001", "西门子 PLC"],
  [/三菱.*PLC|PLC.*三菱/i, "MITSUBISHI-PLC-001", "三菱 PLC"],
  [/欧姆龙.*传感器|传感器.*欧姆龙/i, "OMRON-SENSOR-001", "欧姆龙传感器"],
  [/SMC.*气缸|气缸.*SMC/i, "SMC-CYLINDER-001", "SMC 气缸"],
  [/亚德客.*气缸|气缸.*亚德客/i, "AIRTAC-CYLINDER-001", "亚德客气缸"],
  [/伺服电机/i, "SERVO-MOTOR-001", "伺服电机"],
  [/扫码枪|条码枪/i, "BARCODE-SCANNER-001", "扫码枪"],
  [/工控机|IPC/i, "IPC-001", "工控机"],
  [/触摸屏|HMI/i, "HMI-001", "触摸屏"],
];

function suggestCode(name: string) {
  const rule = codeRules.find(([pattern]) => pattern.test(name));
  return rule ? { code: rule[1], standardName: rule[2] } : { code: null, standardName: name.trim() };
}

function similarKey(name: string) {
  return name.replace(/\s/g, "").replace(/[0-9A-Za-z-_.]/g, "").slice(0, 6);
}

export async function analyzeBom(input: {
  projectId: string;
  bomId: string;
  bomItems: BomAnalysisItem[];
}): Promise<BomAnalysisOutput> {
  const errorItems: BomAnalysisOutput["errorItems"] = [];
  const materialCodeSuggestions: BomAnalysisOutput["materialCodeSuggestions"] = [];
  const normalizedItems: BomAnalysisOutput["normalizedItems"] = [];
  const longCycleWarnings: string[] = [];
  const priceWarnings: string[] = [];
  const substituteSuggestions: BomAnalysisOutput["substituteSuggestions"] = [];
  const duplicateWarnings: string[] = [];
  const seen = new Map<string, BomAnalysisItem>();

  for (const item of input.bomItems) {
    const name = item.originalMaterialName?.trim() ?? "";
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!name) errors.push("物料名称为空");
    if (!item.specification?.trim()) errors.push("规格型号为空");
    if (!item.unit?.trim()) errors.push("单位为空");
    if (item.quantity <= 0) errors.push("数量小于等于 0");
    if (!item.brand && !["通用件", "标准件", "紧固件"].includes(item.category)) warnings.push("品牌为空且非通用件");
    if (item.isNewMaterial) warnings.push("新增物料必须走新物料申请");
    if ((item.purchaseCycleDays ?? 0) > 30) longCycleWarnings.push(`第 ${item.lineNo} 行 ${name} 采购周期 ${item.purchaseCycleDays} 天，存在长周期风险。`);
    if ((item.latestPrice ?? 0) > 50000) priceWarnings.push(`第 ${item.lineNo} 行 ${name} 最近采购价偏高，需要采购复核。`);

    const suggestion = suggestCode(name);
    if (!item.materialCode) {
      materialCodeSuggestions.push({
        id: item.id,
        lineNo: item.lineNo,
        suggestion: suggestion.code,
        reason: suggestion.code ? `按 mock 规则匹配为 ${suggestion.standardName}` : "未匹配到标准物料编码",
      });
    }
    if (!suggestion.code) {
      substituteSuggestions.push({ id: item.id, suggestion: "建议查询 ERP 历史物料或申请新物料编码。" });
    }

    const key = similarKey(name);
    const existing = seen.get(key);
    if (existing && existing.materialCode !== item.materialCode) {
      duplicateWarnings.push(`第 ${existing.lineNo} 行与第 ${item.lineNo} 行名称相似但编码不同，请复核重复物料。`);
    } else if (key) {
      seen.set(key, item);
    }

    const message = [...errors, ...warnings].join("；") || null;
    if (errors.length) errorItems.push({ id: item.id, lineNo: item.lineNo, message: errors.join("；") });
    normalizedItems.push({
      id: item.id,
      standardMaterialName: item.standardMaterialName || suggestion.standardName,
      materialCode: item.materialCode || suggestion.code,
      riskFlag: Boolean(errors.length || warnings.length || !suggestion.code || (item.purchaseCycleDays ?? 0) > 30),
      errorMessage: message,
    });
  }

  const estimatedTotalCost = input.bomItems.reduce((sum, item) => sum + (item.latestPrice ?? 0) * item.quantity, 0);
  return {
    normalizedItems,
    errorItems,
    materialCodeSuggestions,
    duplicateWarnings,
    longCycleWarnings,
    priceWarnings,
    substituteSuggestions,
    estimatedTotalCost,
    canSubmitReview: errorItems.length === 0,
  };
}
