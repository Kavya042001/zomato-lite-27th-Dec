# Zomato Lite

A deliberately small, colourful restaurant review app for **Ludhiana Burrito** (Indian, Sector 32) — built to feel like a place you would love to order from.

Two screens, two API endpoints, two database tables — and one rule underneath all of it:

> **Store facts, compute answers.** Reviews are facts. The average rating, review count, latest review, and relative time labels are computed fresh on every request. There is no `average_rating` column and no `latest_review` column.

**Live:** [zomato-lite-two-gamma.vercel.app/restaurant/1](https://zomato-lite-two-gamma.vercel.app/restaurant/1) · **Code:** [github.com/Kavya042001/zomato-lite-27th-Dec](https://github.com/Kavya042001/zomato-lite-27th-Dec)

## Stack

- Next.js 15 (App Router, TypeScript) and React 19
- Tailwind CSS v4
- Neon Postgres queried with `@neondatabase/serverless`
- Raw SQL only — no ORM
- No auth, no state library, no component library

## Screens

| Route | What it does |
| --- | --- |
| `/restaurant/1` | Zomato-style restaurant page: cover hero with food photography, rating badge, review count, fan-favourite dishes, highlighted latest review, earlier reviews with relative times ("a week ago", "a month ago", "a year ago"), and a sticky write-a-review prompt. |
| `/review/1` | Food-photo panel, interactive 1–5 star picker, comment box, and submit button. Posts to `/api/reviews` and redirects to `/restaurant/1`. |
| `/` | Redirects to `/restaurant/1`. |

The frontend does no rating maths. It receives `averageRating`, `totalReviews`, and finished `timeAgo` text, then prints them. The API decides the values, the order, and the shape.

## API

### `GET /api/restaurants/:id`

Returns `404` if the restaurant does not exist. Otherwise:

```json
{
  "name": "Ludhiana Burrito",
  "cuisine": "Indian",
  "area": "Sector 32",
  "averageRating": 4.4,
  "totalReviews": 5,
  "latestReview": {
    "id": 3,
    "rating": 4,
    "comment": "Solid. Would repeat.",
    "createdAt": "2026-12-25T10:00:12.550Z",
    "timeAgo": "2 days ago"
  },
  "reviews": [
    {
      "id": 2,
      "rating": 4,
      "comment": "Good, but slow service",
      "createdAt": "2026-12-21T10:00:12.480Z",
      "timeAgo": "6 days ago"
    },
    {
      "id": 1,
      "rating": 5,
      "comment": "Paneer burrito is unreal",
      "createdAt": "2026-12-19T10:00:12.408Z",
      "timeAgo": "a week ago"
    }
  ]
}
```

- `averageRating` comes from `ROUND(AVG(rating)::numeric, 1)`.
- `totalReviews` comes from `COUNT(*)`.
- `latestReview` is the newest row by `created_at`.
- `reviews` is every other review, newest first.
- `timeAgo` is a backend-formatted relative label: minutes, hours, days, then "a week ago" / "a month ago" / "a year ago" (or plural counts such as "2 weeks ago").
- With no reviews: `averageRating` is `null`, `totalReviews` is `0`, `latestReview` is `null`, and `reviews` is `[]`.

### `POST /api/reviews`

Request:

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

The backend validates in this order and returns `400` with `{ "error": "..." }` on the first failure:

1. `rating` is a whole number from 1 to 5.
2. `comment` is a non-empty string after trimming whitespace.
3. `restaurantId` refers to a restaurant that exists.

Success returns `201`:

```json
{ "success": true, "reviewId": 6 }
```

The backend repeats these checks even though the form already limits the inputs. Anyone can call the API directly with `curl`, so frontend validation is only a kindness to honest users. Backend validation is the protection.

## Database

`db/schema.sql` defines the two tables:

- `restaurants`: `id`, `name`, `cuisine`, `area`
- `reviews`: `id`, `restaurant_id`, `rating`, `comment`, `created_at`

There are no stored averages or stored "latest review" pointers.

`scripts/setup-db.mjs` recreates both tables and seeds Ludhiana Burrito with five reviews dated 2, 6, 8, 35, and 400 days ago, so the UI shows "2 days ago", "6 days ago", "a week ago", "a month ago", and "a year ago".

## Food photography

The menu imagery lives in `public/images/` and is decorative — the demo is about reviews, not ordering:

- `hero-burrito.jpg`, `review-side.jpg`, `dish-grain-bowl.jpg`: [Unsplash](https://unsplash.com) photos `photo-1635107420756-9f930ed6c97b` and `photo-1546069901-ba9599a7e63c`, used under the Unsplash License.
- `dish-keema-burrito.jpg`, `dish-tandoori-wrap.jpg`, `dish-chana-wrap.jpg`: [TheMealDB](https://www.themealdb.com) meal photos, cropped for the dish cards.

## Run locally

Requirements: Node.js 20 or newer, npm, and a Neon Postgres database.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` with your Neon connection string:

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
   ```

3. Create the tables and seed data:

   ```bash
   npm run db:setup
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000/restaurant/1](http://localhost:3000/restaurant/1).

`.env.local` and `.env` are ignored by Git. Never commit database URLs or tooling tokens.

## Deploy

1. Push this repository to GitHub.
2. Import the repository into Vercel (or deploy with the Vercel CLI).
3. Add `DATABASE_URL` in the Vercel project's Environment Variables for Production, Preview, and Development.
4. Deploy.

If `DATABASE_URL` is missing in Vercel, the build can still succeed while the API fails at runtime. That is the environment-variable lesson in action: configuration must travel with the code.

## Project map

| File | Layer | Plain-English job |
| --- | --- | --- |
| `app/page.tsx` | Frontend | Redirects the site root to `/restaurant/1`. |
| `app/layout.tsx` | Frontend | Shared HTML shell, Geist font, and page metadata. |
| `app/globals.css` | Frontend | Tailwind import, Zomato-inspired colour palette, warm gradient background, and scrollbar helper. |
| `app/icon.svg` | Frontend | Red rounded-square favicon with a white "z". |
| `app/restaurant/[id]/page.tsx` | Frontend | Calls the restaurant API and renders the hero, rating summary, fan favourites, latest review, earlier reviews, and empty/error states. |
| `app/review/[restaurantId]/page.tsx` | Frontend | Star picker with hover preview, comment box, error alert, and submit flow for posting a review. |
| `components/SiteHeader.tsx` | Frontend | Sticky brand header with location chip and context-aware action button. |
| `components/SiteFooter.tsx` | Frontend | Dark footer with brand and quick links. |
| `components/Icons.tsx` | Frontend | Small inline SVG icons (no icon library). |
| `components/StarIcon.tsx` | Frontend | Draws one star. |
| `components/Stars.tsx` | Frontend | Draws a read-only row of five stars for a review. |
| `lib/api-error.ts` | Frontend | Reads the backend's `error` message so the screen can show it verbatim. |
| `lib/time-ago.ts` | Backend | Turns a timestamp into "2 days ago", "a week ago", "a month ago", or "a year ago". |
| `lib/types.ts` | Shared contract | TypeScript shapes for a review (including `timeAgo`) and the restaurant API response. |
| `app/api/restaurants/[id]/route.ts` | Backend | Validates the id, runs the raw SQL for average/count/newest/list, and adds relative-time labels. |
| `app/api/reviews/route.ts` | Backend | Validates incoming reviews, checks the restaurant exists, and inserts one row. |
| `lib/db.ts` | Backend | Creates the Neon query helper from `DATABASE_URL`. |
| `db/schema.sql` | Database | Creates the two tables and their constraints. |
| `scripts/setup-db.mjs` | Database | Recreates the schema and seeds Ludhiana Burrito and five reviews. |
| `public/images/*` | Frontend assets | Burrito, wrap, bowl, and review-panel food photography. |
| `package.json` | Config | Dependencies and scripts, including `db:setup`. |
| `.env.local` | Local config (ignored) | Holds the local Neon connection string. |
| `.gitignore` | Config | Keeps secrets, dependencies, and build output out of Git. |
| `next.config.ts` | Config | Next.js configuration (defaults). |
| `postcss.config.mjs` | Config | Connects Tailwind to the Next.js build. |
| `eslint.config.mjs` | Config | Linting rules. |
| `tsconfig.json` | Config | TypeScript settings and `@/` path alias. |
