"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function BomCreateForm({ projects }: { projects: { id: string; projectName: string }[] }) {
  const router = useRouter();
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [version, setVersion] = useState("V1.0");
  async function submit() {
    const response = await fetch("/api/boms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, version }),
    });
    const data = (await response.json()) as { bom: { id: string } };
    router.push(`/bom/${data.bom.id}`);
    router.refresh();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <label className="space-y-2 text-sm font-medium text-slate-700">
        项目
        <Select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
          {projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
        </Select>
      </label>
      <label className="space-y-2 text-sm font-medium text-slate-700">
        版本
        <Input value={version} onChange={(event) => setVersion(event.target.value)} />
      </label>
      <div className="lg:col-span-2">
        <Button onClick={submit}>创建 BOM</Button>
      </div>
    </div>
  );
}

export function BomItemForm({ bomId, nextLineNo }: { bomId: string; nextLineNo: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    lineNo: nextLineNo,
    originalMaterialName: "",
    standardMaterialName: "",
    materialCode: "",
    specification: "",
    brand: "",
    unit: "pcs",
    quantity: 1,
    category: "电气件",
    isStandardPart: false,
    isNewMaterial: false,
    substituteMaterial: "",
    latestPrice: 0,
    purchaseCycleDays: 7,
  });
  const set = (key: string, value: string | number | boolean) => setForm((prev) => ({ ...prev, [key]: value }));
  async function submit() {
    await fetch(`/api/boms/${bomId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    router.refresh();
  }
  if (!open) return <Button onClick={() => setOpen(true)}>新增 BOM 明细</Button>;
  return (
    <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-4">
      <Input type="number" value={form.lineNo} onChange={(e) => set("lineNo", Number(e.target.value))} placeholder="行号" />
      <Input value={form.originalMaterialName} onChange={(e) => set("originalMaterialName", e.target.value)} placeholder="原始物料名称" />
      <Input value={form.specification} onChange={(e) => set("specification", e.target.value)} placeholder="规格型号" />
      <Input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="品牌" />
      <Input value={form.unit} onChange={(e) => set("unit", e.target.value)} placeholder="单位" />
      <Input type="number" value={form.quantity} onChange={(e) => set("quantity", Number(e.target.value))} placeholder="数量" />
      <Input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="分类" />
      <Input type="number" value={form.latestPrice} onChange={(e) => set("latestPrice", Number(e.target.value))} placeholder="最近采购价" />
      <Input type="number" value={form.purchaseCycleDays} onChange={(e) => set("purchaseCycleDays", Number(e.target.value))} placeholder="采购周期" />
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.isStandardPart} onChange={(e) => set("isStandardPart", e.target.checked)} />标准件</label>
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.isNewMaterial} onChange={(e) => set("isNewMaterial", e.target.checked)} />新增物料</label>
      <div className="flex gap-2 md:col-span-4">
        <Button onClick={submit}>保存明细</Button>
        <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
      </div>
    </div>
  );
}
