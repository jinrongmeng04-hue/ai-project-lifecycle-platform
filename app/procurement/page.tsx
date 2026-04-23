import { ProcurementActions } from "@/components/procurement/procurement-actions";
import { ProjectFilterForm } from "@/components/project/project-filter-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = { pending: "待采购", planned: "待采购", ordered: "已下单", partial_arrived: "部分到货", arrived: "已到货", delayed: "延期", cancelled: "取消" };

export default async function ProcurementPage({ searchParams }: { searchParams: Promise<{ projectId?: string }> }) {
  const { projectId } = await searchParams;
  const projects = await prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } });
  const selected = projectId || projects[0]?.id || "";
  const items = await prisma.purchaseItem.findMany({ where: selected ? { projectId: selected } : undefined, include: { project: true }, orderBy: { expectedArrivalDate: "asc" } });
  const highRisk = items.filter((item) => item.status === "delayed" || item.riskLevel === "high");
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-700">采购管理</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">采购需求与风险看板</h1>
        <p className="mt-2 text-sm text-slate-500">从 BOM 生成采购项，跟踪到货状态，并用 AI 分析交付风险。</p>
      </div>
      <Card>
        <CardHeader title="采购操作" description={`高风险/延期物料 ${highRisk.length} 项`} />
        <CardContent className="space-y-4">
          <ProjectFilterForm projects={projects} value={selected} basePath="/procurement" />
          {selected ? <ProcurementActions projectId={selected} /> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="采购项列表" />
        <CardContent>
          <DataTable>
            <thead className="bg-slate-50"><tr>{["项目","编码","物料名称","规格","数量","供应商","最近价","预计到货","实际到货","状态","风险","AI 建议"].map((h)=><th key={h} className="px-3 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const high = item.status === "delayed" || item.riskLevel === "high";
                return (
                  <tr key={item.id} className={high ? "bg-rose-50/70" : ""}>
                    <td className="px-3 py-3">{item.project.projectName}</td>
                    <td className="px-3 py-3">{item.materialCode ?? "-"}</td>
                    <td className="px-3 py-3 font-medium">{item.materialName}</td>
                    <td className="px-3 py-3">{item.specification ?? "-"}</td>
                    <td className="px-3 py-3">{item.quantity} {item.unit}</td>
                    <td className="px-3 py-3">{item.supplier ?? "未指定"}</td>
                    <td className="px-3 py-3">{formatCurrency(item.latestPrice)}</td>
                    <td className="px-3 py-3">{formatDate(item.expectedArrivalDate)}</td>
                    <td className="px-3 py-3">{formatDate(item.actualArrivalDate)}</td>
                    <td className="px-3 py-3"><Badge className={high ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{statusLabels[item.status]}</Badge></td>
                    <td className="px-3 py-3">{item.riskLevel ?? "-"}</td>
                    <td className="px-3 py-3">{item.aiSuggestion ?? item.riskNote ?? "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        </CardContent>
      </Card>
    </div>
  );
}
