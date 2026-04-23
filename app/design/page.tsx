import { DesignDocumentForm } from "@/components/design/design-document-form";
import { DesignReviewPanel } from "@/components/design/design-review-panel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import type { DesignReviewOutput } from "@/services/ai/designReviewer";

export const dynamic = "force-dynamic";

const docTypeLabels: Record<string, string> = {
  mechanical: "机械设计",
  electrical: "电气设计",
  software: "软件设计",
  process: "工艺流程",
  review: "设计评审",
  方案设计: "方案设计",
  机械设计: "机械设计",
};

function parseReview(output: string | null | undefined): DesignReviewOutput | null {
  if (!output) return null;
  try {
    return JSON.parse(output) as DesignReviewOutput;
  } catch {
    return null;
  }
}

export default async function DesignPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const { projectId } = await searchParams;
  const [projects, docs] = await Promise.all([
    prisma.project.findMany({ select: { id: true, projectName: true }, orderBy: { createdAt: "desc" } }),
    prisma.designDocument.findMany({
      where: projectId ? { projectId } : undefined,
      include: { project: true, uploadedBy: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const records = await prisma.aiRecord.findMany({
    where: { module: "design_review", relatedId: { in: docs.map((doc) => doc.id) } },
    orderBy: { createdAt: "desc" },
  });
  const latestByDoc = new Map<string, (typeof records)[number]>();
  for (const record of records) {
    if (!latestByDoc.has(record.relatedId)) latestByDoc.set(record.relatedId, record);
  }

  const selectedProjectId = projectId || projects[0]?.id || "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-700">研发设计</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">设计资料与 AI 设计检查</h1>
          <p className="mt-2 text-sm text-slate-500">按项目查看设计资料，记录版本、评审状态，并将 AI 检查问题转为任务。</p>
        </div>
      </div>

      <Card>
        <CardHeader title="资料操作" description="MVP 阶段记录文件元数据，不处理真实文件上传流。" />
        <CardContent className="space-y-4">
          <form className="max-w-xl">
            <Select name="projectId" defaultValue={selectedProjectId}>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
            </Select>
            <button className="mt-3 inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 hover:bg-slate-50" formAction="/design" formMethod="get">
              按项目筛选
            </button>
          </form>
          <DesignDocumentForm projects={projects} defaultProjectId={selectedProjectId} />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {docs.map((doc) => {
          const latest = latestByDoc.get(doc.id);
          const review = parseReview(latest?.output);
          return (
            <Card key={doc.id}>
              <CardHeader
                title={doc.title}
                description={`${doc.project.projectName} · ${doc.version} · 上传人：${doc.uploadedBy.name} · ${formatDate(doc.createdAt)}`}
                action={
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{docTypeLabels[doc.docType] ?? doc.docType}</Badge>
                    <Badge className={latest?.confirmed ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : latest ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-slate-50 text-slate-700 ring-slate-200"}>
                      {latest?.confirmed ? "问题已转任务" : latest ? "已 AI 检查" : "待评审"}
                    </Badge>
                  </div>
                }
              />
              <CardContent className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-3 text-sm leading-6 text-slate-700">
                  <p><span className="text-slate-400">文件路径：</span>{doc.fileUrl}</p>
                  <p><span className="text-slate-400">资料说明：</span>{doc.summary ?? "无"}</p>
                  <p><span className="text-slate-400">审核状态：</span>{latest?.confirmed ? "已转任务跟进" : latest ? "AI 检查待处理" : "待 AI 检查"}</p>
                </div>
                <DesignReviewPanel documentId={doc.id} initialReview={review} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
