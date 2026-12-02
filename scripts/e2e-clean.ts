/**
 * Removes the accounts and saved sessions created by `e2e-seed.ts`.
 * Run automatically by `pnpm e2e`; can also be run manually with `pnpm e2e:clean`.
 */
import { rm } from "node:fs/promises";
import path from "node:path";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { E2E_ACCOUNTS } from "../e2e/credentials";

async function main() {
  const usernames = E2E_ACCOUNTS.map((account) => account.username);
  const deleted = await db.delete(users).where(inArray(users.username, usernames)).returning({ id: users.id });
  await rm(path.join(process.cwd(), "e2e", ".auth"), { recursive: true, force: true });
  console.log(`🧹 Removed ${deleted.length} E2E account(s)`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
