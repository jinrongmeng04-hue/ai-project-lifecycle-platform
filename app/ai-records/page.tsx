import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const moduleLabels: Record<string, string> = {
  opportunity: "商机分析",
  project_planning: "项目计划",
  task_decomposition: "任务拆解",
  design_review: "设计检查",
  bom_analysis: "BOM 分析",
  procurement_analysis: "采购分析",
  commissioning_analysis: "调试分析",
  acceptance_generation: "验收生成",
  retrospective_generation: "项目复盘",
};

export default async function AiRecordsPage({ searchParams }: { searchParams: Promise<{ module?: string; confirmed?: string }> }) {
  const filters = await searchParams;
  const records = await prisma.aiRecord.findMany({
    where: {
      module: filters.module || undefined,
      confirmed: filters.confirmed === "true" ? true : filters.confirmed === "false" ? false : undefined,
    },
    include: { confirmedBy: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const modules = await prisma.aiRecord.groupBy({ by: ["module"] });
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-medium text-cyan-700">AI 审计</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">AI 记录与人工确认</h1><p className="mt-2 text-sm text-slate-500">所有 AI 输出默认未确认，采纳后记录确认人与确认时间。</p></div>
      <Card>
        <CardHeader title="筛选" />
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Link className="rounded-md border px-3 py-2 text-sm" href="/ai-records">全部</Link>
            {modules.map((item) => <Link key={item.module} className="rounded-md border px-3 py-2 text-sm" href={`/ai-records?module=${item.module}`}>{moduleLabels[item.module] ?? item.module}</Link>)}
            <Link className="rounded-md border px-3 py-2 text-sm" href="/ai-records?confirmed=false">未确认</Link>
            <Link className="rounded-md border px-3 py-2 text-sm" href="/ai-records?confirmed=true">已确认</Link>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="AI 记录列表" />
        <CardContent>
          <DataTable>
            <thead className="bg-slate-50"><tr>{["模块","提示词","关联 ID","状态","采纳人","采纳时间","创建时间"].map((h)=><th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => <tr key={record.id} className="hover:bg-cyan-50/50">
                <td className="px-4 py-4 font-medium"><Link href={`/ai-records/${record.id}`} className="hover:text-cyan-700">{moduleLabels[record.module] ?? record.module}</Link></td>
                <td className="px-4 py-4 text-slate-600">{record.prompt}</td>
                <td className="px-4 py-4 text-slate-500">{record.relatedId.slice(0, 8)}</td>
                <td className="px-4 py-4"><Badge className={record.confirmed ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{record.confirmed ? "已确认" : "未确认"}</Badge></td>
                <td className="px-4 py-4 text-slate-600">{record.confirmedBy?.name ?? "-"}</td>
                <td className="px-4 py-4 text-slate-600">{formatDate(record.confirmedAt)}</td>
                <td className="px-4 py-4 text-slate-600">{formatDate(record.createdAt)}</td>
              </tr>)}
            </tbody>
          </DataTable>
        </CardContent>
      </Card>
    </div>
  );
}
