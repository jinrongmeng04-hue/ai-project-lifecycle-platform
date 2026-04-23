export async function adviseProcurement(input: {
  projectEndDate: string | Date;
  commissioningStartDate: string | Date;
  purchaseItems: Array<{ materialName: string; materialCode: string | null; status: string; expectedArrivalDate: string | Date; latestPrice?: number | null; riskNote?: string | null }>;
  bomItems: Array<{ originalMaterialName: string; materialCode: string | null; purchaseCycleDays: number | null; latestPrice: number | null; isStandardPart: boolean }>;
}) {
  const commissioning = new Date(input.commissioningStartDate).getTime();
  const deliveryRisks = input.purchaseItems
    .filter((item) => new Date(item.expectedArrivalDate).getTime() > commissioning || item.status === "delayed")
    .map((item) => `${item.materialName} 预计到货晚于调试或当前延期，需项目经理介入。`);
  const priceRisks = input.bomItems
    .filter((item) => (item.latestPrice ?? 0) > 50000)
    .map((item) => `${item.originalMaterialName} 最近采购价偏高，需采购复核。`);
  const longCycleMaterialRisks = input.bomItems
    .filter((item) => (item.purchaseCycleDays ?? 0) > 30)
    .map((item) => `${item.originalMaterialName} 采购周期 ${item.purchaseCycleDays} 天，存在中高风险。`);
  const unordered = input.purchaseItems.filter((item) => item.status === "pending" || item.status === "planned");
  return {
    deliveryRisks,
    priceRisks,
    supplierRisks: input.purchaseItems.filter((item) => !item.materialCode).map((item) => `${item.materialName} 缺少物料编码，供应商报价不可直接下单。`),
    longCycleMaterialRisks,
    substituteMaterialSuggestions: input.bomItems.filter((item) => !item.isStandardPart).map((item) => `${item.originalMaterialName} 建议准备替代料或二供。`),
    managerInterventionNeeded: deliveryRisks.length > 0 || unordered.length > 0,
    summary: `共有 ${deliveryRisks.length} 个交付风险、${priceRisks.length} 个价格风险、${longCycleMaterialRisks.length} 个长周期风险。`,
  };
}
