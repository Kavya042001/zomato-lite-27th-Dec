import { getSql } from "@/lib/db";
import { formatTimeAgo } from "@/lib/time-ago";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

type ReviewRow = Omit<Review, "timeAgo">;

function withTimeAgo(row: ReviewRow): Review {
  return { ...row, timeAgo: formatTimeAgo(row.createdAt) };
}

type RestaurantRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
};

type SummaryRow = {
  averageRating: number | null;
  totalReviews: number;
};

function parseRestaurantId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: rawId } = await context.params;
  const restaurantId = parseRestaurantId(rawId);

  if (restaurantId === null) {
    return Response.json({ error: "Restaurant not found." }, { status: 404 });
  }

  try {
    const sql = getSql();

    const restaurants = (await sql.query(
      "SELECT id, name, cuisine, area FROM restaurants WHERE id = $1",
      [restaurantId],
    )) as RestaurantRow[];

    if (restaurants.length === 0) {
      return Response.json(
        { error: "Restaurant not found." },
        { status: 404 },
      );
    }

    const restaurant = restaurants[0];

    // Answers are computed fresh on every request. Nothing here is stored.
    const summaryRows = (await sql.query(
      `SELECT
         ROUND(AVG(rating)::numeric, 1)::float8 AS "averageRating",
         COUNT(*)::int AS "totalReviews"
       FROM reviews
       WHERE restaurant_id = $1`,
      [restaurantId],
    )) as SummaryRow[];
    const summary = summaryRows[0];

    const latestRows = (await sql.query(
      `SELECT
         id,
         rating,
         comment,
         to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"
       FROM reviews
       WHERE restaurant_id = $1
       ORDER BY created_at DESC, id DESC
       LIMIT 1`,
      [restaurantId],
    )) as ReviewRow[];

    const latestReviewRow = latestRows[0] ?? null;
    const latestReview = latestReviewRow ? withTimeAgo(latestReviewRow) : null;

    // The latest review is shown separately, so the list contains every other review.
    let reviews: Review[] = [];

    if (latestReviewRow !== null) {
      const otherRows = (await sql.query(
        `SELECT
           id,
           rating,
           comment,
           to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"
         FROM reviews
         WHERE restaurant_id = $1 AND id <> $2
         ORDER BY created_at DESC, id DESC`,
        [restaurantId, latestReviewRow.id],
      )) as ReviewRow[];

      reviews = otherRows.map(withTimeAgo);
    }

    return Response.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating: summary.averageRating,
      totalReviews: summary.totalReviews,
      latestReview,
      reviews,
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return Response.json(
      { error: "The restaurant could not be loaded right now. Please try again." },
      { status: 500 },
    );
  }
}
