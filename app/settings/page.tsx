import { ModulePage } from "@/components/layout/module-page";

export default function SettingsPage() {
  return (
    <ModulePage title="系统设置" description="后续扩展角色权限、ERP 连接配置、AI 模型配置和审批流配置。">
      <p className="text-sm text-slate-600">当前 MVP 使用 mock 用户、mock AI 服务和 mock 金蝶云服务。</p>
    </ModulePage>
  );
}
