import "dotenv/config";
import { PrismaClient, Prisma } from "@prisma/client";
export const db = new PrismaClient();
export async function initialize() {
  await db.$executeRawUnsafe("PRAGMA foreign_keys = ON");
  await db.$queryRawUnsafe("PRAGMA journal_mode = WAL");
  await db.$queryRawUnsafe("PRAGMA busy_timeout = 5000");
  await db.$executeRawUnsafe("PRAGMA synchronous = NORMAL");
  await db.$executeRawUnsafe("PRAGMA cache_size = -64000");
  await db.$executeRawUnsafe("PRAGMA temp_store = MEMORY");
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "partner_applications" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "kind" TEXT NOT NULL,
      "contact_name" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "business_name" TEXT NOT NULL DEFAULT '',
      "bike_brand" TEXT NOT NULL DEFAULT '',
      "bike_type" TEXT NOT NULL DEFAULT '',
      "bike_condition" TEXT NOT NULL DEFAULT '',
      "expected_rate" TEXT NOT NULL DEFAULT '',
      "station_label" TEXT NOT NULL DEFAULT '',
      "accessories" TEXT NOT NULL DEFAULT '',
      "address" TEXT NOT NULL DEFAULT '',
      "scale" TEXT NOT NULL DEFAULT '',
      "partnership_type" TEXT NOT NULL DEFAULT '',
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await db.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "partner_applications_kind_created_at_id_idx" ON "partner_applications"("kind", "created_at", "id")`,
  );
}
// SQLite serializes writers. Retry the ENTIRE transaction after a lock conflict.
export async function transaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let n = 0; ; n++) {
    try {
      return await db.$transaction(fn, {
        isolationLevel: "Serializable",
        timeout: 10000,
      });
    } catch (e: any) {
      if (n >= 4 || !["P2034", "P1008", "P2028", "P2010"].includes(e.code))
        throw e;
      await new Promise((r) => setTimeout(r, 60 * (n + 1)));
    }
  }
}
