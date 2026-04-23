import { NextResponse } from "next/server";
import { searchMaterial } from "@/services/erp/kingdeeAdapter";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("keyword") ?? "";
  const items = await searchMaterial(keyword);
  return NextResponse.json({ items });
}
