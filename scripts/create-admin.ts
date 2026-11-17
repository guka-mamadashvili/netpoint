import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in the local or deployment environment before bootstrapping.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  const [schema] = await db.$queryRaw<Array<{ users_table_exists: boolean }>>`SELECT to_regclass('public.np_users') IS NOT NULL AS users_table_exists`;
  if (!schema?.users_table_exists) throw new Error("NETPOINT CMS tables are missing. Apply the migration with `npm run db:deploy`, seed site data with `npm run db:seed`, then retry `npm run admin:create`.");
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    await db.user.update({ where: { id: existing.id }, data: { role: "ADMIN" } });
    console.info(`Administrator role confirmed for ${email}. Existing password was left unchanged.`);
    return;
  }
  const id = crypto.randomUUID();
  const hash = await hashPassword(password);
  await db.$transaction([
    db.user.create({ data: { id, name: "NETPOINT Administrator", email, emailVerified: true, role: "ADMIN" } }),
    db.account.create({ data: { id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash } }),
  ]);
  console.info(`Administrator created for ${email}. Remove ADMIN_PASSWORD from the environment after bootstrap.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Administrator bootstrap failed.");
  process.exitCode = 1;
}).finally(async () => db.$disconnect());
