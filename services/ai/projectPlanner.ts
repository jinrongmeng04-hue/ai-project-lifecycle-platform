export type ProjectPlanningInput = {
  projectName: string;
  customerName: string;
  background: string;
  objective: string;
  scope: string;
  budget: number;
  startDate: string | Date;
  endDate: string | Date;
  projectType: string;
};

export type ProjectMilestoneSuggestion = {
  name: string;
  description: string;
  plannedDate: string;
  ownerRole: string;
};

export type ProjectPlanningOutput = {
  projectCharter: string;
  projectObjectives: string[];
  projectScope: string[];
  deliverables: string[];
  milestones: ProjectMilestoneSuggestion[];
  resourcePlan: string[];
  keyRisks: string[];
  approvalSuggestion: string;
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
};

export async function planProject(input: ProjectPlanningInput): Promise<ProjectPlanningOutput> {
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
  const tightSchedule = totalDays < 60;
  const systemIntegration = /MES|mes|ERP|上位机|PLC|扫码|追溯/.test(`${input.background}${input.scope}`);
  const nonStandard = /非标|兼容|定制|多产品|改造/.test(`${input.background}${input.scope}${input.projectType}`);

  return {
    projectCharter: [
      `项目名称：${input.projectName}`,
      `客户：${input.customerName}`,
      `项目背景：${input.background}`,
      `项目目标：${input.objective}`,
      `项目范围：${input.scope}`,
      `项目周期：${start.toISOString().slice(0, 10)} 至 ${end.toISOString().slice(0, 10)}，计划 ${totalDays} 天。`,
      `预算：${Math.round(input.budget).toLocaleString("zh-CN")} 元。`,
    ].join("\n"),
    projectObjectives: [
      "完成需求冻结、方案评审、设计输出、BOM 审核、采购跟进、装配调试、客户验收和复盘闭环。",
      systemIntegration ? "确保 PLC、上位机、扫码追溯、MES/ERP 等接口边界清晰并完成联调验证。" : "确保设备功能、节拍和验收口径与客户确认一致。",
      "通过 AI 辅助检查降低 BOM、采购、设计、调试和验收资料遗漏风险。",
    ],
    projectScope: [
      "销售交接、项目立项、需求冻结与风险评审。",
      "机械、电气、软件、工艺或视觉相关设计资料输出。",
      "BOM 输出、物料编码匹配、金蝶云 ERP mock 推送建议与人工确认。",
      "采购跟进、装配联调、现场调试、FAT/SAT、客户验收与项目复盘。",
    ],
    deliverables: [
      "立项书与项目计划",
      "设计方案、图纸、接口清单与评审记录",
      "BOM 清单、采购风险清单和 ERP 同步日志",
      "调试问题闭环记录、FAT/SAT 记录、验收资料包",
      "项目复盘和可复用知识沉淀",
    ],
    milestones: [
      { name: "销售交接完成", description: "客户需求、预算、交期、样件和接口资料完成交接。", plannedDate: addDays(start, Math.ceil(totalDays * 0.05)), ownerRole: "销售/项目经理" },
      { name: "立项评审通过", description: "确认项目目标、范围、预算、交付周期和关键风险。", plannedDate: addDays(start, Math.ceil(totalDays * 0.12)), ownerRole: "项目经理" },
      { name: "设计冻结", description: "机械、电气、软件及接口方案完成评审冻结。", plannedDate: addDays(start, Math.ceil(totalDays * 0.35)), ownerRole: "研发设计" },
      { name: "BOM 审核完成", description: "BOM 物料编码、规格、替代料和长周期件完成审核。", plannedDate: addDays(start, Math.ceil(totalDays * 0.45)), ownerRole: "研发/采购" },
      { name: "装配调试完成", description: "设备装配、单机调试、联机调试和主要问题闭环。", plannedDate: addDays(start, Math.ceil(totalDays * 0.75)), ownerRole: "装配/调试" },
      { name: "客户验收完成", description: "FAT/SAT、验收资料包和客户签字确认完成。", plannedDate: addDays(end, 0), ownerRole: "项目经理/调试" },
    ],
    resourcePlan: [
      "项目经理：负责计划、风险、范围和跨部门协调。",
      "机械工程师：负责机构方案、图纸、BOM 和可维护性评审。",
      "电气工程师：负责电气图纸、安全回路、PLC/伺服/传感器选型。",
      "软件/视觉工程师：负责上位机、视觉算法、扫码追溯和系统接口。",
      "采购负责人：负责长周期件、新物料和供应商交付风险。",
      "现场调试：负责装配联调、现场问题闭环、FAT/SAT 支持。",
    ],
    keyRisks: [
      tightSchedule ? "项目周期偏紧，设计冻结、长周期件和现场窗口需要提前锁定。" : "需保持里程碑节奏，避免设计评审和采购启动滞后。",
      nonStandard ? "存在非标或多产品兼容风险，建议在立项阶段确认样件、换型边界和验收样本。" : "需确认客户需求是否存在隐性非标范围。",
      systemIntegration ? "存在系统接口联调风险，建议提前冻结 MES/ERP/PLC/上位机接口信号。" : "若后续增加系统接口，需重新评估预算和交期。",
      "AI 建议不可直接修改正式业务数据，关键节点必须保留人工确认。",
    ],
    approvalSuggestion: tightSchedule || nonStandard || systemIntegration
      ? "建议有条件立项：先组织立项评审，冻结范围、接口、样件和长周期物料，再进入设计阶段。"
      : "建议立项：项目边界相对清晰，可进入项目计划和任务拆解。",
  };
}
