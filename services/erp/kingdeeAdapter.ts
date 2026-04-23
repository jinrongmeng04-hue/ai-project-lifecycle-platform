import { prisma } from "@/lib/db";

const mockMaterials = [
  { materialCode: "SIEMENS-PLC-001", materialName: "西门子 PLC", specification: "S7-1200", unit: "pcs", latestPrice: 4200 },
  { materialCode: "MITSUBISHI-PLC-001", materialName: "三菱 PLC", specification: "FX5U", unit: "pcs", latestPrice: 3900 },
  { materialCode: "OMRON-SENSOR-001", materialName: "欧姆龙传感器", specification: "E3Z", unit: "pcs", latestPrice: 280 },
  { materialCode: "SMC-CYLINDER-001", materialName: "SMC 气缸", specification: "标准气缸", unit: "pcs", latestPrice: 450 },
  { materialCode: "AIRTAC-CYLINDER-001", materialName: "亚德客气缸", specification: "标准气缸", unit: "pcs", latestPrice: 260 },
  { materialCode: "SERVO-MOTOR-001", materialName: "伺服电机", specification: "750W EtherCAT", unit: "pcs", latestPrice: 3200 },
  { materialCode: "BARCODE-SCANNER-001", materialName: "扫码枪", specification: "工业以太网", unit: "pcs", latestPrice: 1800 },
  { materialCode: "IPC-001", materialName: "工控机", specification: "i5/16G/512G", unit: "pcs", latestPrice: 6500 },
  { materialCode: "HMI-001", materialName: "触摸屏", specification: "10 inch", unit: "pcs", latestPrice: 2200 },
];

async function log(action: string, requestPayload: unknown, responsePayload: unknown, status: "success" | "failed" = "success", errorMessage?: string) {
  await prisma.erpSyncLog.create({
    data: {
      module: "kingdee",
      action,
      requestPayload: JSON.stringify(requestPayload),
      responsePayload: JSON.stringify(responsePayload),
      status,
      errorMessage,
    },
  });
}

export async function searchMaterial(keyword: string) {
  const result = mockMaterials.filter((item) => item.materialName.includes(keyword) || item.materialCode.includes(keyword.toUpperCase()));
  await log("searchMaterial", { keyword }, result);
  return result;
}

export async function createMaterial(material: { materialName: string; specification?: string; unit?: string; category?: string }) {
  const response = {
    materialCode: `NEW-MAT-${Date.now().toString().slice(-6)}`,
    materialName: material.materialName,
    specification: material.specification ?? "待完善",
    unit: material.unit ?? "pcs",
    status: "created_mock",
  };
  await log("createMaterial", material, response);
  return response;
}

export async function pushBom(bomId: string) {
  const bom = await prisma.bom.findUnique({ where: { id: bomId }, include: { project: true, items: true } });
  if (!bom) {
    const response = { error: "BOM 不存在" };
    await log("pushBom", { bomId }, response, "failed", response.error);
    throw new Error(response.error);
  }
  if (bom.status !== "approved") {
    const response = { error: "只有已审核 BOM 才能推送 ERP" };
    await log("pushBom", { bomId, status: bom.status }, response, "failed", response.error);
    throw new Error(response.error);
  }
  const count = await prisma.erpSyncLog.count({ where: { action: "pushBom", status: "success" } });
  const erpBillNo = `ERP-BOM-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(count + 1).padStart(3, "0")}`;
  const response = { erpBillNo, status: "success", itemCount: bom.items.length };
  await prisma.bom.update({ where: { id: bom.id }, data: { status: "pushed_to_erp", erpBillNo, pushedAt: new Date() } });
  await log("pushBom", { bomNo: bom.bomNo, projectNo: bom.project.projectNo, items: bom.items }, response);
  return response;
}

export async function getPurchaseOrders(projectNo: string) {
  const response = [{ orderNo: `PO-${projectNo}-001`, status: "ordered", supplier: "mock 供应商" }];
  await log("getPurchaseOrders", { projectNo }, response);
  return response;
}

export async function getInventory(materialCode: string) {
  const response = { materialCode, availableQty: Math.floor(Math.random() * 20), warehouse: "mock 主仓" };
  await log("getInventory", { materialCode }, response);
  return response;
}

export async function syncPurchaseStatus(projectNo: string) {
  const response = { projectNo, synced: true, updatedItems: 3 };
  await log("syncPurchaseStatus", { projectNo }, response);
  return response;
}
