import { prisma } from "./db";

export async function getCurrentUser() {
  const user =
    (await prisma.user.findUnique({ where: { email: "admin@example.com" } })) ??
    (await prisma.user.findFirst({ orderBy: { createdAt: "asc" } }));

  if (!user) {
    throw new Error("Mock user is missing. Run `npm.cmd run db:seed` first.");
  }

  return user;
}
