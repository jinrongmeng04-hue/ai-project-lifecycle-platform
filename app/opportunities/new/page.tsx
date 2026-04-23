import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { OpportunityForm } from "@/components/opportunity/opportunity-form";

export default function NewOpportunityPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-700">商机管理</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">新建商机</h1>
        <p className="mt-2 text-sm text-slate-500">录入客户需求后，可在详情页触发 AI 商机分析。</p>
      </div>
      <Card>
        <CardHeader title="商机信息" description="预算、交期和需求文本会作为 AI 分析输入。" />
        <CardContent>
          <OpportunityForm />
        </CardContent>
      </Card>
    </div>
  );
}
