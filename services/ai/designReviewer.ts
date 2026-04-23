export type DesignReviewInput = {
  projectObjective: string;
  projectScope: string;
  documentType: string;
  documentDescription: string;
  customerRequirement: string;
};

export type DesignReviewOutput = {
  missingSafetyRequirements: string[];
  missingCycleTimeRequirements: string[];
  maintenanceSpaceIssues: string[];
  electricalRisks: string[];
  softwareRisks: string[];
  customerConfirmationNeeded: string[];
  suggestedReviewQuestions: string[];
  suggestedTasks: {
    title: string;
    description: string;
    department: string;
    priority: "low" | "medium" | "high" | "urgent";
  }[];
};

export async function reviewDesign(input: DesignReviewInput): Promise<DesignReviewOutput> {
  const text = `${input.projectObjective}\n${input.projectScope}\n${input.documentDescription}\n${input.customerRequirement}`;
  const mentionsSafety = /安全|急停|安全门|防护|光栅/.test(text);
  const mentionsCycle = /节拍|CT|cycle|产能|秒/.test(text);
  const mentionsCompatibility = /兼容|多产品|换型|样件/.test(text);
  const mentionsTraceability = /扫码|追溯|MES|mes|条码/.test(text);
  const mentionsMaintenance = /维护|检修|空间|抽拉|快拆/.test(text);
  const isElectrical = input.documentType === "electrical" || /电气|PLC|伺服|传感器/.test(input.documentDescription);
  const isSoftware = input.documentType === "software" || /软件|上位机|视觉|算法|接口/.test(input.documentDescription);

  const suggestedTasks = [
    !mentionsSafety && {
      title: "补充安全防护与急停设计输入",
      description: "确认急停、安全门、光栅、防护罩和安全回路设计要求，并补充到设计评审清单。",
      department: "研发设计部",
      priority: "high" as const,
    },
    !mentionsCycle && {
      title: "确认设备节拍与产能验收口径",
      description: "与客户确认 CT、产能、测试样本和节拍异常处理方式。",
      department: "项目管理部",
      priority: "high" as const,
    },
    mentionsTraceability && {
      title: "冻结扫码追溯与 MES 接口信号",
      description: "整理扫码、追溯字段、MES 接口协议和异常重传逻辑，提交客户确认。",
      department: "研发设计部",
      priority: "high" as const,
    },
    !mentionsMaintenance && {
      title: "复核维护空间与易损件更换路径",
      description: "检查相机、光源、传感器、气缸和夹具的维护空间，避免现场检修受限。",
      department: "研发设计部",
      priority: "medium" as const,
    },
  ].filter(Boolean) as DesignReviewOutput["suggestedTasks"];

  return {
    missingSafetyRequirements: mentionsSafety ? [] : ["未明确安全防护、急停、安全门或安全回路要求。"],
    missingCycleTimeRequirements: mentionsCycle ? [] : ["未看到明确节拍/产能/CT 验收要求。"],
    maintenanceSpaceIssues: mentionsMaintenance ? [] : ["维护空间、易损件更换路径和检修姿态需要补充说明。"],
    electricalRisks: isElectrical
      ? ["需复核急停回路、安全门、伺服抱闸、传感器 IO 点位和电气柜散热。"]
      : ["当前资料未覆盖电气风险，若涉及 PLC/伺服/传感器需补充电气评审。"],
    softwareRisks: isSoftware || mentionsTraceability
      ? ["需确认扫码追溯、MES 接口、异常重试、日志字段和权限边界。"]
      : ["当前资料未覆盖软件/视觉接口风险，若后续增加需重新评审。"],
    customerConfirmationNeeded: [
      !mentionsCompatibility ? "产品兼容范围、样件版本和换型边界需客户确认。" : "",
      mentionsTraceability ? "MES/扫码追溯字段、接口协议和异常处理需客户确认。" : "",
      "FAT/SAT 验收样本、验收节拍和资料包清单需客户确认。",
    ].filter(Boolean),
    suggestedReviewQuestions: [
      "安全门、急停、光栅、防护罩是否已经进入设计输入？",
      "节拍、良率、误判率、漏判率或产能是否有可验收指标？",
      "产品兼容范围和换型方式是否已经冻结？",
      "扫码追溯、MES 对接和接口信号是否需要客户盖章确认？",
      "维护空间是否支持现场快速更换相机、光源、传感器和夹具？",
      "是否存在缺少关键设计输入导致 BOM 或采购返工的风险？",
    ],
    suggestedTasks,
  };
}
