import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

type ExistingRestaurantRow = { id: number };
type InsertedReviewRow = { id: number };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON.");
  }

  if (!isObject(body)) {
    return badRequest("Request body must be a JSON object.");
  }

  const { restaurantId, rating, comment } = body;

  // Validate in this order: rating, comment, then restaurant existence.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return badRequest("Rating must be a whole number from 1 to 5.");
  }

  if (typeof comment !== "string" || comment.trim().length === 0) {
    return badRequest("Comment cannot be empty.");
  }

  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId < 1
  ) {
    return badRequest("Restaurant does not exist.");
  }

  try {
    const sql = getSql();

    const restaurants = (await sql.query(
      "SELECT id FROM restaurants WHERE id = $1",
      [restaurantId],
    )) as ExistingRestaurantRow[];

    if (restaurants.length === 0) {
      return badRequest("Restaurant does not exist.");
    }

    const inserted = (await sql.query(
      `INSERT INTO reviews (restaurant_id, rating, comment)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [restaurantId, rating, comment.trim()],
    )) as InsertedReviewRow[];

    return Response.json(
      { success: true, reviewId: inserted[0].id },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return Response.json(
      { error: "The review could not be saved right now. Please try again." },
      { status: 500 },
    );
  }
}
