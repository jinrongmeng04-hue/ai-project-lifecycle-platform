export async function generateRetrospective(input: {
  projectInfo: { projectName: string; budget: number; startDate: string | Date; endDate: string | Date };
  tasks: Array<{ status: string; progress: number }>;
  bomItems: Array<{ riskFlag: boolean; latestPrice: number | null; quantity: number }>;
  purchaseItems: Array<{ status: string }>;
  commissioningIssues: Array<{ status: string; title: string }>;
  acceptanceItems: Array<{ status: string; itemName: string }>;
}) {
  const doneTasks = input.tasks.filter((task) => task.status === "done").length;
  const bomRiskCount = input.bomItems.filter((item) => item.riskFlag).length;
  const delayedPurchases = input.purchaseItems.filter((item) => item.status === "delayed").length;
  const openIssues = input.commissioningIssues.filter((item) => item.status !== "closed").length;
  const failedAcceptance = input.acceptanceItems.filter((item) => item.status === "failed").map((item) => item.itemName);
  return {
    projectOverview: `${input.projectInfo.projectName} 覆盖从立项、设计、BOM、采购、调试到验收的全过程。`,
    goalAchievement: `任务完成 ${doneTasks}/${input.tasks.length}，整体进度由任务闭环和验收结果综合判断。`,
    scheduleDeviation: delayedPurchases || openIssues ? "采购延期或调试未关闭问题对进度形成影响。" : "当前未发现显著进度偏差。",
    costDeviation: `BOM 风险项 ${bomRiskCount} 个，需复核价格异常和新增物料成本。`,
    qualityIssues: failedAcceptance.length ? `未通过验收项：${failedAcceptance.join("、")}` : "未发现重大验收质量问题。",
    procurementIssues: delayedPurchases ? `${delayedPurchases} 个采购项延期。` : "采购交付整体可控。",
    commissioningIssuesSummary: openIssues ? `${openIssues} 个调试问题未关闭。` : "调试问题已基本闭环。",
    customerFeedbackSummary: "MVP 阶段暂无客户反馈字段，建议后续接入验收意见。",
    lessonsLearned: ["设计冻结前确认接口和样件", "BOM 审核前完成物料编码匹配", "长周期件提前锁定供应商"],
    reusableExperience: ["AI BOM 风险扫描", "调试问题规则化排查", "FAT/SAT 清单模板"],
    improvementActions: ["建立新物料申请前置机制", "采购延期自动预警", "验收资料包缺失检查"],
  };
}
