import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BomActions } from "@/components/bom/bom-actions";
import { BomItemForm } from "@/components/bom/bom-forms";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = { draft: "草稿", checking: "检查中", reviewing: "审核中", approved: "已审核", pushed_to_erp: "已推送 ERP" };

export default async function BomDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ risk?: string }> }) {
  const { id } = await params;
  const { risk } = await searchParams;
  const bom = await prisma.bom.findUnique({ where: { id }, include: { project: true, items: { orderBy: { lineNo: "asc" } }, createdBy: true, approvedBy: true } });
  if (!bom) notFound();
  const logs = await prisma.erpSyncLog.findMany({ where: { action: { in: ["pushBom", "searchMaterial", "createMaterial"] } }, orderBy: { createdAt: "desc" }, take: 8 });
  const items = risk === "1" ? bom.items.filter((item) => item.riskFlag || item.errorMessage || (item.purchaseCycleDays ?? 0) > 30) : bom.items;
  const riskCount = bom.items.filter((item) => item.riskFlag || item.errorMessage).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/bom" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700"><ArrowLeft className="size-4" />返回 BOM 列表</Link>
          <h1 className="mt-3 text-2xl font-semibold text-slate-950">{bom.bomNo} · {bom.project.projectName}</h1>
          <p className="mt-2 text-sm text-slate-500">版本 {bom.version} · 创建人 {bom.createdBy.name} · ERP 单据：{bom.erpBillNo ?? "未推送"}</p>
        </div>
        <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{labels[bom.status]}</Badge>
      </div>
      <Card>
        <CardHeader title="BOM 操作" description="AI 建议不会自动覆盖正式明细，审核通过后才能推送 ERP。" />
        <CardContent><BomActions bomId={bom.id} canPush={bom.status === "approved"} /></CardContent>
      </Card>
      <Card>
        <CardHeader title="BOM 明细表" description={`共 ${bom.items.length} 行，异常/风险 ${riskCount} 行`} action={<Link href={risk === "1" ? `/bom/${bom.id}` : `/bom/${bom.id}?risk=1`} className="text-sm text-cyan-700">{risk === "1" ? "查看全部" : "仅看异常"}</Link>} />
        <CardContent className="space-y-4">
          <BomItemForm bomId={bom.id} nextLineNo={(bom.items.at(-1)?.lineNo ?? 0) + 1} />
          <DataTable>
            <thead className="bg-slate-50"><tr>{["行号","原始物料","标准物料","编码","规格","品牌","单位","数量","分类","标准件","新物料","替代料","最近价","周期","风险","异常说明"].map((h)=><th key={h} className="px-3 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const longCycle = (item.purchaseCycleDays ?? 0) > 30;
                const rowClass = item.errorMessage ? "bg-rose-50/70" : item.riskFlag || longCycle ? "bg-amber-50/60" : "";
                return (
                  <tr key={item.id} className={rowClass}>
                    <td className="px-3 py-3">{item.lineNo}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{item.originalMaterialName || "空"}</td>
                    <td className="px-3 py-3">{item.standardMaterialName ?? "-"}</td>
                    <td className="px-3 py-3">{item.materialCode ?? "未匹配"}</td>
                    <td className="px-3 py-3">{item.specification || "空"}</td>
                    <td className="px-3 py-3">{item.brand ?? "-"}</td>
                    <td className="px-3 py-3">{item.unit || "空"}</td>
                    <td className="px-3 py-3">{item.quantity}</td>
                    <td className="px-3 py-3">{item.category}</td>
                    <td className="px-3 py-3">{item.isStandardPart ? "是" : "否"}</td>
                    <td className="px-3 py-3">{item.isNewMaterial ? "是" : "否"}</td>
                    <td className="px-3 py-3">{item.substituteMaterial ?? "-"}</td>
                    <td className="px-3 py-3">{formatCurrency(item.latestPrice)}</td>
                    <td className="px-3 py-3"><Badge className={longCycle ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{item.purchaseCycleDays ?? "-"} 天</Badge></td>
                    <td className="px-3 py-3">{item.riskFlag ? "是" : "否"}</td>
                    <td className="px-3 py-3 text-rose-700">{item.errorMessage ?? "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="ERP 同步日志" />
        <CardContent className="space-y-3">
          {logs.map((log) => <div key={log.id} className="rounded-lg border border-slate-200 p-3 text-sm"><span className="font-medium">{log.action}</span> · {log.status} · {formatDate(log.createdAt)} {log.errorMessage ? `· ${log.errorMessage}` : ""}</div>)}
        </CardContent>
      </Card>
    </div>
  );
}
