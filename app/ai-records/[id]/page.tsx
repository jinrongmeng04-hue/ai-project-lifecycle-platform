import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function pretty(value: string) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

export default async function AiRecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await prisma.aiRecord.findUnique({ where: { id }, include: { confirmedBy: true } });
  if (!record) notFound();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/ai-records" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700"><ArrowLeft className="size-4" />返回 AI 记录</Link>
        <h1 className="mt-3 text-2xl font-semibold text-slate-950">{record.module}</h1>
        <div className="mt-2 flex flex-wrap gap-2"><Badge className={record.confirmed ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>{record.confirmed ? "已确认" : "未确认"}</Badge><span className="text-sm text-slate-500">确认人：{record.confirmedBy?.name ?? "-"} · 确认时间：{formatDate(record.confirmedAt)}</span></div>
      </div>
      <Card><CardHeader title="基础信息" /><CardContent className="space-y-2 text-sm text-slate-700"><p>关联 ID：{record.relatedId}</p><p>提示词：{record.prompt}</p><p>创建时间：{formatDate(record.createdAt)}</p></CardContent></Card>
      <Card><CardHeader title="输入 JSON" /><CardContent><pre className="overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5 text-slate-100">{pretty(record.input)}</pre></CardContent></Card>
      <Card><CardHeader title="输出 JSON" /><CardContent><pre className="overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5 text-slate-100">{pretty(record.output)}</pre></CardContent></Card>
    </div>
  );
}
