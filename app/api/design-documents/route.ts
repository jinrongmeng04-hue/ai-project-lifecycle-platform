import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { designDocumentCreateSchema } from "@/types/design";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = designDocumentCreateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const user = await getCurrentUser();
  const document = await prisma.designDocument.create({
    data: {
      projectId: parsed.data.projectId,
      title: parsed.data.title,
      docType: parsed.data.docType,
      version: parsed.data.version,
      fileUrl: parsed.data.fileUrl,
      summary: parsed.data.summary,
      uploadedById: user.id,
    },
  });
  return NextResponse.json({ document });
}
