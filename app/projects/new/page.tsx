import { Suspense } from "react";
import { ProjectForm } from "@/components/project/project-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const [managers, opportunities] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ["project_manager", "admin", "management"] }, status: "active" },
      select: { id: true, name: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.opportunity.findMany({
      where: { project: null },
      select: {
        id: true,
        customerName: true,
        industry: true,
        requirementText: true,
        estimatedBudget: true,
        expectedDeliveryDate: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-700">项目立项</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">新建项目</h1>
        <p className="mt-2 text-sm text-slate-500">可直接创建项目，也可从尚未转项目的商机带入客户、需求、预算和交期。</p>
      </div>
      <Card>
        <CardHeader title="项目基础信息" description="创建后可进入详情页生成 AI 立项书和项目计划草案。" />
        <CardContent>
          <Suspense fallback={<p className="text-sm text-slate-500">加载项目表单...</p>}>
            <ProjectForm
              managers={managers}
              opportunities={opportunities.map((item) => ({
                ...item,
                expectedDeliveryDate: item.expectedDeliveryDate.toISOString(),
              }))}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
