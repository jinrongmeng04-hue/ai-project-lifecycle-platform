import { NextResponse } from "next/server";
import { pushBom } from "@/services/erp/kingdeeAdapter";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const response = await pushBom(id);
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "推送失败" }, { status: 400 });
  }
}
