import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const notFound = () => Response.json({ error: "Restaurant not found." }, { status: 404 });

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) return notFound();

  const sql = db();
  const [restaurant] = await sql`SELECT name, cuisine, area FROM restaurants WHERE id = ${id}`;
  if (!restaurant) return notFound();

  // Nothing here is stored. It is all computed now, from the reviews.
  // With no reviews: AVG is NULL (not 0, which would look like a bad rating), COUNT is 0.
  const [stats, latest, older] = await sql.transaction([
    sql`SELECT ROUND(AVG(rating), 1)::float AS "averageRating", COUNT(*)::int AS "totalReviews"
        FROM reviews WHERE restaurant_id = ${id}`,
    sql`SELECT id, rating, comment, created_at AS "createdAt" FROM reviews
        WHERE restaurant_id = ${id} ORDER BY created_at DESC, id DESC LIMIT 1`,
    sql`SELECT id, rating, comment, created_at AS "createdAt" FROM reviews
        WHERE restaurant_id = ${id} ORDER BY created_at DESC, id DESC OFFSET 1`,
  ]);

  return Response.json({
    ...restaurant,
    ...stats[0],
    latestReview: latest[0] ?? null,
    reviews: older,
  });
}
