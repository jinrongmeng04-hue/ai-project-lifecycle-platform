export async function createKingdeeMaterialMock(materialName: string) {
  return {
    status: "pending_confirmation",
    materialName,
    materialCodeSuggestion: `MAT-${Date.now().toString().slice(-6)}`,
    message: "mock 金蝶云物料创建建议已生成，需人工确认后提交。",
  };
}
