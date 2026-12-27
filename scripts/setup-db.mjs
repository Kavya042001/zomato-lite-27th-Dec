import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is missing. Add it to .env.local before running npm run db:setup.",
  );
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const schema = await readFile(path.join(projectRoot, "db", "schema.sql"), "utf8");
const statements = schema
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

// Start from a clean slate so the command can be run more than once safely.
await sql.query("DROP TABLE IF EXISTS reviews");
await sql.query("DROP TABLE IF EXISTS restaurants");

for (const statement of statements) {
  await sql.query(statement);
}

const [restaurant] = await sql.query(
  `INSERT INTO restaurants (name, cuisine, area)
   VALUES ($1, $2, $3)
   RETURNING id, name, cuisine, area`,
  ["Ludhiana Burrito", "Indian", "Sector 32"],
);

// The dates span days, weeks, months and a year so every relative-time label
// ("2 days ago", "a week ago", "a month ago", "a year ago") is visible on the page.
const seedReviews = [
  { rating: 5, comment: "Paneer burrito is unreal", daysAgo: 8 },
  { rating: 4, comment: "Good, but slow service", daysAgo: 6 },
  { rating: 4, comment: "Solid. Would repeat.", daysAgo: 2 },
  {
    rating: 4,
    comment: "Tried the new menu last month. Really good.",
    daysAgo: 35,
  },
  {
    rating: 5,
    comment: "Came back after a year. Still the best burrito in Sector 32.",
    daysAgo: 400,
  },
];

for (const review of seedReviews) {
  await sql.query(
    `INSERT INTO reviews (restaurant_id, rating, comment, created_at)
     VALUES ($1, $2, $3, NOW() - ($4::int * INTERVAL '1 day'))`,
    [restaurant.id, review.rating, review.comment, review.daysAgo],
  );
}

const restaurants = await sql.query(
  "SELECT id, name, cuisine, area FROM restaurants ORDER BY id",
);
const reviews = await sql.query(
  `SELECT id, restaurant_id, rating, comment, created_at
   FROM reviews
   ORDER BY created_at`,
);

console.log("Database setup complete.");
console.log("\nrestaurants");
console.table(restaurants);
console.log("\nreviews");
console.table(reviews);
