import "dotenv/config";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export function openHistoryDatabase(readOnly = false) {
  const url = process.env.DATABASE_URL || "file:./dev.db";
  if (!url.startsWith("file:") || process.env.NODE_ENV === "production") {
    throw new Error(
      "History data is for a local SQLite demo, never production.",
    );
  }
  const file = path.resolve(root, "prisma", url.slice(5));
  const relative = path.relative(path.join(root, "prisma"), file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Demo database must be inside backend/prisma.");
  }
  const db = new DatabaseSync(file, { readOnly });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=10000;");
  return { db, file };
}

export function epoch(value) {
  return typeof value === "number" ? value : Date.parse(value);
}
