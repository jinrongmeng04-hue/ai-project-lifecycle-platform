export async function analyzeCommissioningIssue(input: {
  projectType: string;
  station: string;
  issueTitle: string;
  issueDescription: string;
  severity: string;
  relatedEquipment?: string;
}) {
  const text = `${input.issueTitle} ${input.issueDescription}`;
  const steps: string[] = [];
  const causes: string[] = [];
  if (/扫码|条码|未识别/.test(text)) {
    causes.push("扫码枪触发异常、通讯协议/IP/串口参数不一致、MES 接口异常、条码质量不足。");
    steps.push("检查扫码枪触发信号、通讯参数、网络连通性、MES 返回值和条码打印质量。");
  }
  if (/气缸不到位/.test(text)) {
    causes.push("气压不足、磁性开关位置偏移、节流阀设置不当、电磁阀异常或机械卡滞。");
    steps.push("检查气源压力、磁性开关、电磁阀输出、节流阀和机构运动阻力。");
  }
  if (/伺服报警/.test(text)) {
    causes.push("驱动器报警码、限位、负载、参数或编码器线缆异常。");
    steps.push("读取报警码，检查限位、负载惯量、参数、抱闸和编码器线缆。");
  }
  if (/PLC 通讯|PLC通讯|通讯/.test(text)) {
    causes.push("IP、站号、网络、协议、心跳信号或交换机异常。");
    steps.push("检查 IP/站号、ping、协议配置、心跳包和交换机端口。");
  }
  if (/视觉误判|误判/.test(text)) {
    causes.push("光源、相机曝光、产品定位、算法阈值或样本覆盖不足。");
    steps.push("复核光源角度、曝光、定位一致性、阈值和 NG/OK 样本集。");
  }
  if (!steps.length) {
    causes.push("可能与现场工况、设计输入、接口信号或装配偏差相关。");
    steps.push("先复现问题，检查日志、信号、机构动作、传感器状态和最近变更。");
  }
  return {
    issueSummary: `${input.station} 发生 ${input.issueTitle}，严重程度 ${input.severity}。`,
    possibleCauses: causes,
    troubleshootingSteps: steps,
    historicalCaseReference: "可参考历史调试问题中通讯、扫码、气动和视觉类问题的排查闭环。",
    needEngineeringSupport: input.severity === "high" || input.severity === "critical",
    acceptanceImpact: input.severity === "critical" ? "可能阻塞 FAT/SAT 和客户验收。" : "需关闭后纳入验收问题清单。",
    suggestedOwnerRole: /视觉|扫码|MES|PLC|通讯/.test(text) ? "软件/电气工程师" : "调试工程师",
  };
}
