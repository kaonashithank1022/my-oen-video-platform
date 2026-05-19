import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { user } from "../lib/db/schema";

const email = process.argv[2];

if (!email) {
  console.error("Usage: npm run set-admin -- <email>");
  process.exit(1);
}

async function main() {
  const result = await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email))
    .returning({ id: user.id, email: user.email, role: user.role });

  if (result.length === 0) {
    console.error(`User not found: ${email}`);
    process.exit(1);
  }

  console.log(`Done: ${result[0].email} is now ${result[0].role}`);
}

main();
