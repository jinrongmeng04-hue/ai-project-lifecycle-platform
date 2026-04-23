import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { opportunityStatusLabels, statusTone } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  const opportunities = await prisma.opportunity.findMany({
    include: { createdBy: true, project: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-700">商机管理</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">销售商机与 AI 分析</h1>
          <p className="mt-2 text-sm text-slate-500">AI 生成商机评估建议，采纳和转项目均需人工确认。</p>
        </div>
        <Link href="/opportunities/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800">
          <Plus className="size-4" />
          新建商机
        </Link>
      </div>

      <Card>
        <CardHeader title="商机列表" description="展示客户、需求、预算、交期、AI 评分和转项目状态。" />
        <CardContent>
          <DataTable>
            <thead className="bg-slate-50">
              <tr>
                {["商机编号", "客户名称", "行业", "预计预算", "预计交期", "状态", "AI 评分", "创建人", "创建时间"].map((header) => (
                  <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {opportunities.map((item) => (
                <tr key={item.id} className="transition hover:bg-cyan-50/50">
                  <td className="px-4 py-4 font-medium text-slate-950">
                    <Link href={`/opportunities/${item.id}`} className="hover:text-cyan-700">
                      {item.opportunityNo}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-slate-700">{item.customerName}</td>
                  <td className="px-4 py-4 text-slate-600">{item.industry}</td>
                  <td className="px-4 py-4 text-slate-600">{formatCurrency(item.estimatedBudget)}</td>
                  <td className="px-4 py-4 text-slate-600">{formatDate(item.expectedDeliveryDate)}</td>
                  <td className="px-4 py-4">
                    <Badge className={statusTone[item.status] ?? "bg-slate-50 text-slate-700 ring-slate-200"}>
                      {opportunityStatusLabels[item.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{item.aiScore ?? "-"}</td>
                  <td className="px-4 py-4 text-slate-600">{item.createdBy.name}</td>
                  <td className="px-4 py-4 text-slate-600">{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </CardContent>
      </Card>
    </div>
  );
}
