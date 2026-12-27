import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const statements = ["db/schema.sql", "db/seed.sql"]
  .flatMap((f) => readFileSync(f, "utf8").split(";"))
  .map((s) => s.trim())
  .filter(Boolean);

await sql.transaction(statements.map((s) => sql.query(s)));
console.table(await sql`SELECT * FROM restaurants`);
console.table(await sql`SELECT * FROM reviews ORDER BY id`);
