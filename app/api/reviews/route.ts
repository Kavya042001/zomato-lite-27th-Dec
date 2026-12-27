import { db } from "@/lib/db";

const bad = (error: string) => Response.json({ error }, { status: 400 });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { restaurantId, rating, comment } = body ?? {};

  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return bad("Rating must be a whole number from 1 to 5.");
  if (typeof comment !== "string" || !comment.trim())
    return bad("Comment cannot be empty.");
  if (!Number.isInteger(restaurantId) || restaurantId < 1 || restaurantId > 2147483647)
    return bad("That restaurant does not exist.");

  const sql = db();
  const found = await sql`SELECT 1 FROM restaurants WHERE id = ${restaurantId}`;
  if (!found.length) return bad("That restaurant does not exist.");

  const [row] = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id`;
  return Response.json({ success: true, reviewId: row.id }, { status: 201 });
}
