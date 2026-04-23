import {
  Bot,
  BriefcaseBusiness,
  ClipboardCheck,
  ClipboardList,
  Factory,
  FileCheck2,
  FlaskConical,
  Gauge,
  PackageSearch,
  Settings,
  ShoppingCart,
  Target,
} from "lucide-react";

export const appName = "AI 项目全生命周期管理平台";

export const navigationItems = [
  { href: "/dashboard", label: "项目驾驶舱", icon: Gauge },
  { href: "/opportunities", label: "商机管理", icon: Target },
  { href: "/projects", label: "项目管理", icon: BriefcaseBusiness },
  { href: "/tasks", label: "任务看板", icon: ClipboardList },
  { href: "/design", label: "研发设计", icon: FlaskConical },
  { href: "/bom", label: "BOM 管理", icon: PackageSearch },
  { href: "/procurement", label: "采购管理", icon: ShoppingCart },
  { href: "/commissioning", label: "现场调试", icon: Factory },
  { href: "/acceptance", label: "交付验收", icon: ClipboardCheck },
  { href: "/retrospectives", label: "项目复盘", icon: FileCheck2 },
  { href: "/ai-records", label: "AI 记录", icon: Bot },
  { href: "/settings", label: "系统设置", icon: Settings },
] as const;

export const projectStatusLabels: Record<string, string> = {
  initiating: "立项中",
  designing: "研发设计",
  bom: "BOM 阶段",
  purchasing: "采购中",
  commissioning: "现场调试",
  acceptance: "交付验收",
  closed: "已关闭",
};

export const opportunityStatusLabels: Record<string, string> = {
  new: "新商机",
  analyzing: "分析中",
  qualified: "已评估",
  rejected: "已拒绝",
  converted: "已转项目",
};

export const taskStatusLabels: Record<string, string> = {
  todo: "待处理",
  in_progress: "进行中",
  review: "评审中",
  done: "已完成",
  blocked: "阻塞",
};

export const riskLevelLabels: Record<string, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

export const statusTone: Record<string, string> = {
  new: "bg-sky-50 text-sky-700 ring-sky-200",
  analyzing: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  qualified: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  converted: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  high: "bg-rose-50 text-rose-700 ring-rose-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const dashboardColors = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0891b2"];
