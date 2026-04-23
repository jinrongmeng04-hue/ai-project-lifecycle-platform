import { prisma } from "@/lib/db";

export async function createAiRecord({
  module,
  relatedId,
  prompt,
  input,
  output,
}: {
  module: string;
  relatedId: string;
  prompt: string;
  input: unknown;
  output: unknown;
}) {
  return prisma.aiRecord.create({
    data: {
      module,
      relatedId,
      prompt,
      input: JSON.stringify(input),
      output: JSON.stringify(output),
      confirmed: false,
    },
  });
}

export async function confirmAiRecord(recordId: string, userId: string) {
  return prisma.aiRecord.update({
    where: { id: recordId },
    data: {
      confirmed: true,
      confirmedById: userId,
      confirmedAt: new Date(),
    },
  });
}

export async function getAiRecordsByModule(module: string) {
  return prisma.aiRecord.findMany({
    where: { module },
    include: { confirmedBy: true },
    orderBy: { createdAt: "desc" },
  });
}
