const baseChecklist = [
  "设备外观检查",
  "安全防护检查",
  "急停功能检查",
  "单机动作测试",
  "自动运行测试",
  "节拍测试",
  "精度测试",
  "扫码追溯测试",
  "NG 分拣测试",
  "MES 对接测试",
  "报警记录测试",
  "权限管理测试",
  "操作培训确认",
  "资料交付确认",
];

export async function generateAcceptanceDocs(input: {
  projectObjective: string;
  projectScope: string;
  bomSummary: string;
  commissioningIssues: string[];
  customerRequirement: string;
}) {
  return {
    fatChecklist: baseChecklist.map((name) => ({ name, standard: `FAT 阶段确认：${name}满足项目目标和客户需求。` })),
    satChecklist: baseChecklist.map((name) => ({ name, standard: `SAT 阶段现场确认：${name}满足客户验收标准。` })),
    operationManualOutline: ["设备概述", "开机流程", "自动运行", "异常处理", "权限说明"],
    maintenanceManualOutline: ["日常点检", "易损件更换", "安全注意事项", "故障代码", "维护周期"],
    trainingRecordTemplate: ["培训人员", "培训内容", "实操确认", "客户签字"],
    customerIssueList: input.commissioningIssues.map((issue) => `需确认整改闭环：${issue}`),
    deliverySummary: `围绕 ${input.projectObjective}，交付范围包括 ${input.projectScope}。BOM 摘要：${input.bomSummary}。`,
  };
}
