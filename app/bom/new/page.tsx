import { BomCreateForm } from "@/components/bom/bom-forms";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewBomPage() {
  const projects = await prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-700">BOM 管理</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">新建 BOM</h1>
      </div>
      <Card>
        <CardHeader title="BOM 主表" description="创建后进入详情页新增明细。" />
        <CardContent><BomCreateForm projects={projects} /></CardContent>
      </Card>
    </div>
  );
}
