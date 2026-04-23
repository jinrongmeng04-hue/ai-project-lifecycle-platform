import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function ModulePage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-700">MVP 模块</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </div>
      <Card>
        <CardHeader title="当前阶段" description="先建立数据模型、模块边界和可导航页面，业务动作逐步扩展。" />
        <CardContent>{children ?? <p className="text-sm text-slate-600">该模块已预留页面与组件目录。</p>}</CardContent>
      </Card>
    </div>
  );
}
