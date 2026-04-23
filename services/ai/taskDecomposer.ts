export type TaskDecomposeInput = {
  projectObjective: string;
  projectScope: string;
  projectType: string;
  startDate: string | Date;
  endDate: string | Date;
  teamRoles: string[];
};

export type TaskDraft = {
  phase: string;
  title: string;
  description: string;
  suggestedOwnerRole: string;
  department: string;
  priority: "low" | "medium" | "high" | "urgent";
  estimatedDays: number;
  dependencies: string[];
  risks: string[];
};

export type TaskDecomposeOutput = {
  phases: string[];
  tasks: TaskDraft[];
  subtasks: Record<string, string[]>;
  suggestedOwnerRole: string;
  estimatedDays: number;
  dependencies: string[];
  risks: string[];
};

const phases = [
  "销售交接",
  "项目立项",
  "机械设计",
  "电气设计",
  "软件设计",
  "BOM 输出",
  "BOM 审核",
  "ERP 录入",
  "采购跟进",
  "装配",
  "现场调试",
  "FAT",
  "SAT",
  "客户验收",
  "项目复盘",
];

const phaseConfig: Record<string, { role: string; department: string; days: number }> = {
  销售交接: { role: "销售/项目经理", department: "销售部", days: 2 },
  项目立项: { role: "项目经理", department: "项目管理部", days: 3 },
  机械设计: { role: "机械工程师", department: "研发设计部", days: 8 },
  电气设计: { role: "电气工程师", department: "研发设计部", days: 7 },
  软件设计: { role: "软件/视觉工程师", department: "研发设计部", days: 8 },
  "BOM 输出": { role: "研发工程师", department: "研发设计部", days: 3 },
  "BOM 审核": { role: "项目经理/采购", department: "项目管理部", days: 2 },
  "ERP 录入": { role: "ERP/BOM 专员", department: "采购部", days: 2 },
  采购跟进: { role: "采购负责人", department: "采购部", days: 12 },
  装配: { role: "装配负责人", department: "制造部", days: 10 },
  现场调试: { role: "调试工程师", department: "现场调试部", days: 10 },
  FAT: { role: "项目经理/调试", department: "项目管理部", days: 3 },
  SAT: { role: "调试工程师", department: "现场调试部", days: 4 },
  客户验收: { role: "项目经理", department: "项目管理部", days: 2 },
  项目复盘: { role: "项目经理", department: "项目管理部", days: 1 },
};

export async function decomposeTasks(input: TaskDecomposeInput): Promise<TaskDecomposeOutput> {
  const integrationRisk = /MES|ERP|PLC|上位机|扫码|追溯/i.test(`${input.projectObjective}${input.projectScope}`);
  const compatibilityRisk = /兼容|多产品|非标|定制|改造/.test(`${input.projectScope}${input.projectType}`);

  const tasks = phases.map((phase, index) => {
    const config = phaseConfig[phase];
    return {
      phase,
      title: `${phase} - ${input.projectType}项目`,
      description: `围绕项目目标“${input.projectObjective.slice(0, 48)}”完成${phase}阶段输出，并形成可追溯记录。`,
      suggestedOwnerRole: config.role,
      department: config.department,
      priority: index <= 1 || phase.includes("BOM") || phase.includes("调试") ? "high" : "medium",
      estimatedDays: config.days,
      dependencies: index === 0 ? [] : [phases[index - 1]],
      risks: [
        phase.includes("设计") && compatibilityRisk ? "产品兼容范围不清会导致返工。" : "",
        phase.includes("ERP") || phase.includes("BOM") ? "物料编码和新物料创建需要人工确认。" : "",
        phase.includes("调试") && integrationRisk ? "接口联调和现场网络稳定性可能影响验收。" : "",
      ].filter(Boolean),
    } satisfies TaskDraft;
  });

  return {
    phases,
    tasks,
    subtasks: Object.fromEntries(
      tasks.map((task) => [
        task.title,
        [
          "明确输入资料和责任人",
          "完成阶段输出并提交评审",
          "记录风险、问题和人工确认结论",
        ],
      ]),
    ),
    suggestedOwnerRole: "项目经理",
    estimatedDays: tasks.reduce((sum, task) => sum + task.estimatedDays, 0),
    dependencies: ["需求冻结", "设计冻结", "BOM 审核", "采购到货", "现场窗口", "客户验收"],
    risks: [
      compatibilityRisk ? "非标/兼容需求需要在机械、电气、软件设计前冻结。" : "需求变更需要走人工确认流程。",
      integrationRisk ? "接口信号、通讯协议和 MES/ERP 边界需提前确认。" : "如新增系统接口，需要重新评估计划。",
      "AI 拆解为任务草案，导入正式任务前需人工选择。",
    ],
  };
}
