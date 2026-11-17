import { PrismaClient } from "@prisma/client";

const client = new PrismaClient();

async function main() {
  const rows = await client.$queryRaw<Array<{ tablename: string }>>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
  console.info("TABLES");
  console.info(rows.map((row) => row.tablename).join("\n") || "No public tables found.");
  const columns = await client.$queryRaw<Array<{ table_name: string; column_name: string; data_type: string; is_nullable: string }>>`SELECT table_name, column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`;
  console.info("\nCOLUMNS");
  for (const column of columns) console.info(`${column.table_name}.${column.column_name} ${column.data_type}${column.is_nullable === "YES" ? " nullable" : ""}`);
  console.info("\nROW COUNTS");
  for (const row of rows) {
    const count = await client.$queryRawUnsafe<Array<{ count: bigint }>>(`SELECT count(*)::bigint AS count FROM public."${row.tablename.replaceAll('"', '""')}"`);
    console.info(`${row.tablename}: ${count[0]?.count ?? 0}`);
  }
  const demoSummary = await client.$queryRaw<Array<{ table_name: string; is_demo: boolean; published: boolean; count: bigint }>>`SELECT 'projects' AS table_name, is_demo, published, count(*)::bigint AS count FROM public.projects GROUP BY is_demo, published UNION ALL SELECT 'services' AS table_name, is_demo, published, count(*)::bigint AS count FROM public.services GROUP BY is_demo, published`;
  console.info("\nPUBLISHED / DEMO COUNTS");
  for (const item of demoSummary) console.info(`${item.table_name}: published=${item.published}, demo=${item.is_demo}, count=${item.count}`);
}

main().catch((error: unknown) => {
  console.error("Could not inspect the database.", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
}).finally(async () => client.$disconnect());
