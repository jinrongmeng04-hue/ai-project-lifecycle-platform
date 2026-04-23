import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = {
  draft: "草稿",
  checking: "检查中",
  reviewing: "审核中",
  approved: "已审核",
  pushed_to_erp: "已推送 ERP",
};

export default async function BomPage() {
  const boms = await prisma.bom.findMany({
    include: { project: true, items: true, createdBy: true, approvedBy: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-cyan-700">BOM 管理</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">BOM 核心管理</h1>
          <p className="mt-2 text-sm text-slate-500">物料明细、AI 校验、异常处理、审核和金蝶云 ERP mock 推送。</p>
        </div>
        <Link href="/bom/new" className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white"><Plus className="size-4" />新建 BOM</Link>
      </div>
      <Card>
        <CardHeader title="BOM 列表" />
        <CardContent>
          <DataTable>
            <thead className="bg-slate-50"><tr>{["BOM 编号","项目","版本","状态","明细","异常","ERP 单据","创建人","创建时间"].map((h)=><th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {boms.map((bom) => {
                const riskCount = bom.items.filter((item) => item.riskFlag).length;
                return (
                  <tr key={bom.id} className="hover:bg-cyan-50/50">
                    <td className="px-4 py-4 font-medium"><Link href={`/bom/${bom.id}`} className="hover:text-cyan-700">{bom.bomNo}</Link></td>
                    <td className="px-4 py-4 text-slate-600">{bom.project.projectName}</td>
                    <td className="px-4 py-4 text-slate-600">{bom.version}</td>
                    <td className="px-4 py-4"><Badge className="bg-slate-50 text-slate-700 ring-slate-200">{labels[bom.status]}</Badge></td>
                    <td className="px-4 py-4 text-slate-600">{bom.items.length}</td>
                    <td className="px-4 py-4"><Badge className={riskCount ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}>{riskCount}</Badge></td>
                    <td className="px-4 py-4 text-slate-600">{bom.erpBillNo ?? "-"}</td>
                    <td className="px-4 py-4 text-slate-600">{bom.createdBy.name}</td>
                    <td className="px-4 py-4 text-slate-600">{formatDate(bom.createdAt)}</td>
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
