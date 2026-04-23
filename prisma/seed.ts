import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const daysFromNow = (days: number) => {
  const date = new Date("2026-04-19T09:00:00.000Z");
  date.setDate(date.getDate() + days);
  return date;
};

async function main() {
  await prisma.aiRecord.deleteMany();
  await prisma.erpSyncLog.deleteMany();
  await prisma.retrospective.deleteMany();
  await prisma.acceptanceItem.deleteMany();
  await prisma.commissioningIssue.deleteMany();
  await prisma.purchaseItem.deleteMany();
  await prisma.bomItem.deleteMany();
  await prisma.bom.deleteMany();
  await prisma.designDocument.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.user.deleteMany();

  const users = await prisma.$transaction([
    prisma.user.create({
      data: { name: "林知远", email: "admin@example.com", role: "admin", department: "数字化中心" },
    }),
    prisma.user.create({
      data: { name: "周婉", email: "sales@example.com", role: "sales", department: "销售部" },
    }),
    prisma.user.create({
      data: { name: "陈澈", email: "pm@example.com", role: "project_manager", department: "项目管理部" },
    }),
    prisma.user.create({
      data: { name: "赵工", email: "engineer@example.com", role: "engineer", department: "研发设计部" },
    }),
    prisma.user.create({
      data: { name: "钱敏", email: "procurement@example.com", role: "procurement", department: "采购部" },
    }),
    prisma.user.create({
      data: { name: "孙磊", email: "commissioning@example.com", role: "commissioning", department: "现场调试部" },
    }),
    prisma.user.create({
      data: { name: "吴总", email: "management@example.com", role: "management", department: "管理层" },
    }),
  ]);

  const [admin, sales, pm, engineer, procurement, commissioning, management] = users;

  const opportunities = await prisma.$transaction([
    prisma.opportunity.create({
      data: {
        opportunityNo: "OPP-2026-001",
        customerName: "华东新能源科技",
        industry: "新能源电池",
        contactPerson: "王经理",
        contactPhone: "13800010001",
        requirementText: "电池托盘 CCD 检测线，兼容多产品，需要 MES 对接，交期紧。",
        estimatedBudget: 1850000,
        expectedDeliveryDate: daysFromNow(45),
        source: "老客户转介绍",
        status: "qualified",
        aiScore: 82,
        aiSummary: "需求清晰但存在多产品兼容与 MES 对接复杂度。",
        aiRisk: "高风险：交期紧，接口联调窗口有限。",
        aiSuggestion: "建议先做样件验证和接口冻结评审。",
        createdById: sales.id,
      },
    }),
    prisma.opportunity.create({
      data: {
        opportunityNo: "OPP-2026-002",
        customerName: "江南汽车零部件",
        industry: "汽车零部件",
        contactPerson: "李主任",
        contactPhone: "13800010002",
        requirementText: "自动上下料改造，包含扫码、防错、节拍优化。",
        estimatedBudget: 920000,
        expectedDeliveryDate: daysFromNow(70),
        source: "展会线索",
        status: "new",
        createdById: sales.id,
      },
    }),
    prisma.opportunity.create({
      data: {
        opportunityNo: "OPP-2026-003",
        customerName: "苏州精密装备",
        industry: "3C 电子",
        contactPerson: "赵总",
        contactPhone: "13800010003",
        requirementText: "非标装配机，预算有限，需要兼容三代产品。",
        estimatedBudget: 560000,
        expectedDeliveryDate: daysFromNow(35),
        source: "官网咨询",
        status: "analyzing",
        aiScore: 58,
        aiSummary: "预算与复杂度不匹配。",
        aiRisk: "中高风险：非标开发和兼容需求会推高设计成本。",
        aiSuggestion: "建议拆分一期范围，先锁定核心工位。",
        createdById: sales.id,
      },
    }),
    prisma.opportunity.create({
      data: {
        opportunityNo: "OPP-2026-004",
        customerName: "宁波医疗器械",
        industry: "医疗器械",
        contactPerson: "陈女士",
        contactPhone: "13800010004",
        requirementText: "包装线视觉检测与剔除，需符合验证文档要求。",
        estimatedBudget: 1280000,
        expectedDeliveryDate: daysFromNow(95),
        source: "渠道伙伴",
        status: "qualified",
        aiScore: 76,
        aiSummary: "业务价值明确，验证资料工作量较高。",
        aiRisk: "中风险：验收资料包需提前规划。",
        aiSuggestion: "建议在立项时加入文档交付清单。",
        createdById: sales.id,
      },
    }),
    prisma.opportunity.create({
      data: {
        opportunityNo: "OPP-2026-005",
        customerName: "常州储能系统",
        industry: "储能",
        contactPerson: "刘工",
        contactPhone: "13800010005",
        requirementText: "老线升级，PLC 与上位机通讯改造，现场窗口只有 5 天。",
        estimatedBudget: 680000,
        expectedDeliveryDate: daysFromNow(28),
        source: "售后增购",
        status: "new",
        createdById: sales.id,
      },
    }),
  ]);

  const projects = await prisma.$transaction([
    prisma.project.create({
      data: {
        projectNo: "PRJ-2026-001",
        projectName: "华东新能源 CCD 检测线",
        customerName: "华东新能源科技",
        projectManagerId: pm.id,
        projectType: "视觉检测集成",
        background: "客户新产线需要提高检测一致性并接入 MES。",
        objective: "完成 CCD 检测、数据追溯和异常防错闭环。",
        scope: "机械、电气、视觉、软件、现场调试与验收资料。",
        startDate: daysFromNow(-20),
        endDate: daysFromNow(38),
        budget: 1850000,
        status: "bom",
        priority: "high",
        riskLevel: "high",
        opportunityId: opportunities[0].id,
      },
    }),
    prisma.project.create({
      data: {
        projectNo: "PRJ-2026-002",
        projectName: "江南汽车自动上下料改造",
        customerName: "江南汽车零部件",
        projectManagerId: pm.id,
        projectType: "产线自动化改造",
        background: "现有人工上下料瓶颈明显，质量追溯不足。",
        objective: "提升节拍并减少人工误装。",
        scope: "机器人上下料、扫码、防错与节拍优化。",
        startDate: daysFromNow(-12),
        endDate: daysFromNow(60),
        budget: 920000,
        status: "designing",
        priority: "medium",
        riskLevel: "medium",
        opportunityId: opportunities[1].id,
      },
    }),
    prisma.project.create({
      data: {
        projectNo: "PRJ-2026-003",
        projectName: "苏州精密非标装配机",
        customerName: "苏州精密装备",
        projectManagerId: pm.id,
        projectType: "非标装配",
        background: "客户希望一台设备覆盖三代产品装配。",
        objective: "完成核心装配、检测和换型流程。",
        scope: "机械方案、电气控制、工艺验证。",
        startDate: daysFromNow(-40),
        endDate: daysFromNow(-3),
        budget: 560000,
        status: "commissioning",
        priority: "urgent",
        riskLevel: "high",
        opportunityId: opportunities[2].id,
      },
    }),
    prisma.project.create({
      data: {
        projectNo: "PRJ-2026-004",
        projectName: "宁波医疗包装视觉检测",
        customerName: "宁波医疗器械",
        projectManagerId: pm.id,
        projectType: "视觉检测与验证",
        background: "客户包装线需要在线检测和验证资料。",
        objective: "实现缺陷识别、剔除和验证文档交付。",
        scope: "视觉算法、剔除机构、数据报表、验收资料。",
        startDate: daysFromNow(-5),
        endDate: daysFromNow(85),
        budget: 1280000,
        status: "initiating",
        priority: "medium",
        riskLevel: "medium",
        opportunityId: opportunities[3].id,
      },
    }),
    prisma.project.create({
      data: {
        projectNo: "PRJ-2026-005",
        projectName: "常州储能老线通讯升级",
        customerName: "常州储能系统",
        projectManagerId: pm.id,
        projectType: "老线升级",
        background: "现场停线窗口短，需要升级 PLC 与上位机通讯。",
        objective: "完成通讯稳定性提升和现场切换。",
        scope: "PLC 程序、上位机通讯、现场验证。",
        startDate: daysFromNow(-30),
        endDate: daysFromNow(4),
        budget: 680000,
        status: "acceptance",
        priority: "high",
        riskLevel: "medium",
      },
    }),
  ]);

  for (const project of projects) {
    await prisma.projectMember.createMany({
      data: [
        { projectId: project.id, userId: pm.id, role: "项目经理" },
        { projectId: project.id, userId: engineer.id, role: "研发工程师" },
        { projectId: project.id, userId: procurement.id, role: "采购负责人" },
        { projectId: project.id, userId: commissioning.id, role: "调试负责人" },
      ],
    });
  }

  const taskTemplates = [
    ["需求冻结评审", "确认需求边界、验收口径和风险清单", "项目管理部", pm.id],
    ["机械方案设计", "完成布局、机构选型和关键件确认", "研发设计部", engineer.id],
    ["BOM 校验", "检查物料编码、规格和长周期风险", "研发设计部", engineer.id],
    ["采购跟进", "跟进关键物料交期并同步风险", "采购部", procurement.id],
    ["现场调试", "完成单机、联机和异常问题闭环", "现场调试部", commissioning.id],
  ] as const;

  let taskIndex = 1;
  for (const project of projects) {
    for (let i = 0; i < taskTemplates.length; i += 1) {
      const [title, description, department, ownerId] = taskTemplates[i];
      await prisma.task.create({
        data: {
          taskNo: `TASK-2026-${String(taskIndex).padStart(3, "0")}`,
          projectId: project.id,
          title,
          description,
          ownerId,
          department,
          priority: i >= 3 ? "high" : "medium",
          status: i < 2 ? "done" : i === 2 ? "review" : i === 3 ? "in_progress" : "todo",
          startDate: daysFromNow(-18 + i * 5),
          dueDate: daysFromNow(-8 + i * 10),
          progress: i < 2 ? 100 : i === 2 ? 75 : i === 3 ? 45 : 10,
          dependencies: i === 0 ? null : `TASK-2026-${String(taskIndex - 1).padStart(3, "0")}`,
          aiSuggestion: i === 2 ? "建议先处理未匹配物料编码和长周期件。" : null,
        },
      });
      taskIndex += 1;
    }
  }

  const boms = await prisma.$transaction([
    prisma.bom.create({
      data: {
        bomNo: "BOM-2026-001",
        projectId: projects[0].id,
        version: "V1.0",
        status: "reviewing",
        createdById: engineer.id,
      },
    }),
    prisma.bom.create({
      data: {
        bomNo: "BOM-2026-002",
        projectId: projects[2].id,
        version: "V0.9",
        status: "checking",
        createdById: engineer.id,
      },
    }),
  ]);

  const bomItems = await prisma.$transaction([
    prisma.bomItem.create({
      data: {
        bomId: boms[0].id,
        lineNo: 1,
        originalMaterialName: "工业相机 1200W",
        standardMaterialName: "工业相机 1200 万像素",
        materialCode: "CAM-1200-01",
        specification: "GigE, 1200W, 2/3 inch",
        brand: "Hikrobot",
        unit: "pcs",
        quantity: 4,
        category: "视觉件",
        isStandardPart: true,
        latestPrice: 6800,
        purchaseCycleDays: 18,
      },
    }),
    prisma.bomItem.create({
      data: {
        bomId: boms[0].id,
        lineNo: 2,
        originalMaterialName: "定制光源控制器",
        standardMaterialName: null,
        materialCode: null,
        specification: "4 通道可编程",
        brand: "定制",
        unit: "pcs",
        quantity: 2,
        category: "电气件",
        isNewMaterial: true,
        riskFlag: true,
        errorMessage: "未匹配物料编码，需要人工确认新物料。",
        purchaseCycleDays: 35,
      },
    }),
    prisma.bomItem.create({
      data: {
        bomId: boms[0].id,
        lineNo: 3,
        originalMaterialName: "伺服电机 750W",
        standardMaterialName: "伺服电机 750W 带抱闸",
        materialCode: "SRV-750-BR",
        specification: "750W, EtherCAT",
        brand: "Inovance",
        unit: "pcs",
        quantity: 6,
        category: "电气件",
        isStandardPart: true,
        latestPrice: 3200,
        purchaseCycleDays: 22,
      },
    }),
    prisma.bomItem.create({
      data: {
        bomId: boms[1].id,
        lineNo: 1,
        originalMaterialName: "柔性夹具模块",
        specification: "兼容三代产品",
        brand: "自制",
        unit: "set",
        quantity: 1,
        category: "机械件",
        isNewMaterial: true,
        riskFlag: true,
        errorMessage: "非标定制件需确认设计图纸和加工周期。",
        purchaseCycleDays: 28,
      },
    }),
  ]);

  await prisma.purchaseItem.createMany({
    data: [
      {
        projectId: projects[0].id,
        bomItemId: bomItems[0].id,
        materialName: "工业相机 1200 万像素",
        materialCode: "CAM-1200-01",
        supplier: "海康机器人代理商",
        quantity: 4,
        unit: "pcs",
        expectedArrivalDate: daysFromNow(10),
        status: "ordered",
      },
      {
        projectId: projects[0].id,
        bomItemId: bomItems[1].id,
        materialName: "定制光源控制器",
        supplier: "本地电气供应商",
        quantity: 2,
        unit: "pcs",
        expectedArrivalDate: daysFromNow(25),
        status: "delayed",
        riskNote: "新物料编码未创建，影响采购下单。",
      },
      {
        projectId: projects[2].id,
        bomItemId: bomItems[3].id,
        materialName: "柔性夹具模块",
        supplier: "协作加工厂",
        quantity: 1,
        unit: "set",
        expectedArrivalDate: daysFromNow(-2),
        status: "delayed",
        riskNote: "加工图纸版本变更导致延期。",
      },
    ],
  });

  await prisma.designDocument.createMany({
    data: [
      {
        projectId: projects[0].id,
        title: "CCD 检测线总体方案",
        docType: "方案设计",
        version: "V1.2",
        fileUrl: "/mock/docs/prj-001-solution.pdf",
        summary: "包含视觉站布局、相机选型和 MES 接口说明。",
        uploadedById: engineer.id,
      },
      {
        projectId: projects[2].id,
        title: "柔性夹具设计说明",
        docType: "机械设计",
        version: "V0.8",
        fileUrl: "/mock/docs/prj-003-fixture.pdf",
        summary: "列出三代产品兼容范围和换型步骤。",
        uploadedById: engineer.id,
      },
    ],
  });

  await prisma.commissioningIssue.createMany({
    data: [
      {
        projectId: projects[2].id,
        issueNo: "ISS-2026-001",
        title: "夹具定位重复精度波动",
        description: "连续运行后定位偏差超过验收阈值。",
        severity: "high",
        owner: "孙磊",
        status: "open",
        foundAt: daysFromNow(-5),
        aiSuggestion: "建议检查夹紧气压稳定性并复核导向件磨损。",
      },
      {
        projectId: projects[2].id,
        issueNo: "ISS-2026-002",
        title: "扫码枪偶发超时",
        description: "上位机日志显示 3 次通讯超时。",
        severity: "medium",
        owner: "赵工",
        status: "processing",
        foundAt: daysFromNow(-4),
      },
      {
        projectId: projects[4].id,
        issueNo: "ISS-2026-003",
        title: "PLC 心跳包丢失",
        description: "现场网络切换后上位机偶发报警。",
        severity: "medium",
        owner: "孙磊",
        status: "resolved",
        foundAt: daysFromNow(-3),
      },
    ],
  });

  await prisma.acceptanceItem.createMany({
    data: [
      {
        projectId: projects[4].id,
        itemName: "通讯稳定性测试",
        requirement: "连续运行 8 小时无通讯中断。",
        owner: "孙磊",
        dueDate: daysFromNow(2),
        status: "ready",
        evidenceUrl: "/mock/evidence/prj-005-comm-log.xlsx",
      },
      {
        projectId: projects[4].id,
        itemName: "维护手册",
        requirement: "提交客户版维护手册和点检表。",
        owner: "赵工",
        dueDate: daysFromNow(4),
        status: "pending",
        remark: "资料包缺少维护手册。",
      },
      {
        projectId: projects[3].id,
        itemName: "验证资料包模板",
        requirement: "确认 IQ/OQ 验证资料模板。",
        owner: "陈澈",
        dueDate: daysFromNow(6),
        status: "pending",
      },
    ],
  });

  await prisma.retrospective.create({
    data: {
      projectId: projects[4].id,
      summary: "老线通讯升级项目整体按计划推进，现场窗口管理有效。",
      wins: "提前完成离线仿真；现场切换脚本清晰。",
      problems: "维护手册准备滞后；网络异常日志字段不足。",
      improvements: "后续老线升级项目立项时强制加入资料包检查项。",
      knowledgeNotes: "PLC 心跳包监控建议加入边缘网关本地缓存策略。",
    },
  });

  await prisma.erpSyncLog.createMany({
    data: [
      {
        module: "bom",
        action: "push_bom",
        requestPayload: JSON.stringify({ bomNo: "BOM-2026-001" }),
        responsePayload: JSON.stringify({ billNo: "K3-BOM-0001" }),
        status: "success",
      },
      {
        module: "material",
        action: "create_material",
        requestPayload: JSON.stringify({ materialName: "定制光源控制器" }),
        status: "failed",
        errorMessage: "物料分类缺失，等待人工确认。",
      },
    ],
  });

  await prisma.aiRecord.createMany({
    data: [
      {
        module: "opportunity",
        relatedId: opportunities[0].id,
        prompt: "分析商机可行性和交付风险",
        input: opportunities[0].requirementText,
        output: JSON.stringify({ aiScore: 82, riskLevel: "high", suggestion: "先做样件验证和接口冻结评审。" }),
        confirmed: true,
        confirmedById: sales.id,
      },
      {
        module: "bom",
        relatedId: boms[0].id,
        prompt: "检查 BOM 风险",
        input: "BOM-2026-001",
        output: JSON.stringify({ risks: ["3 个物料编码待确认", "1 个长周期定制件"] }),
      },
      {
        module: "commissioning",
        relatedId: projects[2].id,
        prompt: "总结未关闭调试问题",
        input: "ISS-2026-001, ISS-2026-002",
        output: JSON.stringify({ overdueIssues: 2, suggestion: "优先关闭夹具定位重复精度问题。" }),
      },
      {
        module: "acceptance",
        relatedId: projects[4].id,
        prompt: "检查验收资料完整性",
        input: "PRJ-2026-005",
        output: JSON.stringify({ missing: ["维护手册"], suggestion: "验收前补齐维护手册和点检表。" }),
      },
    ],
  });

  await prisma.opportunity.update({
    where: { id: opportunities[0].id },
    data: { status: "converted" },
  });
  await prisma.opportunity.update({
    where: { id: opportunities[1].id },
    data: { status: "converted" },
  });
  await prisma.opportunity.update({
    where: { id: opportunities[2].id },
    data: { status: "converted" },
  });
  await prisma.opportunity.update({
    where: { id: opportunities[3].id },
    data: { status: "converted" },
  });

  console.log("Seed data created.");
  console.log(`Users: ${users.length}, Opportunities: ${opportunities.length}, Projects: ${projects.length}`);
  console.log(`Admin login mock user: ${admin.name}; management user: ${management.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
