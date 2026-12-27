"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Stars } from "@/components/Stars";
import { getApiError } from "@/lib/api-error";
import type { RestaurantPageData } from "@/lib/types";

const reviewDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function formatReviewDate(value: string) {
  return reviewDateFormatter.format(new Date(value));
}

const primaryLinkClass =
  "inline-flex h-12 items-center justify-center rounded-xl bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-[#3a3129] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function RestaurantPage() {
  const params = useParams<{ id: string }>();
  const restaurantId = params.id;

  const [restaurant, setRestaurant] = useState<RestaurantPageData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    setRestaurant(null);
    setLoadError(null);

    async function loadRestaurant() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`, {
          cache: "no-store",
        });
        const data: unknown = await response.json().catch(() => null);

        if (ignore) {
          return;
        }

        if (!response.ok) {
          setLoadError(getApiError(data) ?? "Restaurant could not be loaded.");
          return;
        }

        setRestaurant(data as RestaurantPageData);
      } catch {
        if (!ignore) {
          setLoadError(
            "Could not reach the server. Check your connection and try again.",
          );
        }
      }
    }

    loadRestaurant();

    return () => {
      ignore = true;
    };
  }, [restaurantId]);

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
        <p className="text-base leading-7 text-muted">{loadError}</p>
      </main>
    );
  }

  if (restaurant === null) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-12 sm:py-16">
        <p className="text-sm text-muted">Loading restaurant...</p>
      </main>
    );
  }

  const reviewHref = `/review/${restaurantId}`;
  const hasReviews = restaurant.latestReview !== null;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
          {restaurant.name}
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          {restaurant.cuisine}
          <span aria-hidden="true" className="mx-2 text-line">
            /
          </span>
          {restaurant.area}
        </p>
      </header>

      <section aria-label="Rating summary" className="mt-10">
        <div className="flex items-end gap-4">
          <span className="text-7xl font-semibold leading-none tracking-[-0.06em] text-ink sm:text-8xl">
            {restaurant.averageRating === null ? "—" : restaurant.averageRating}
          </span>
          <div className="pb-1">
            <p className="text-sm font-medium text-ink">
              {restaurant.averageRating === null ? "No rating yet" : "out of 5"}
            </p>
            <p className="mt-1 text-sm text-muted">
              {restaurant.totalReviews}{" "}
              {restaurant.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      </section>

      {restaurant.latestReview ? (
        <section aria-labelledby="latest-review-heading" className="mt-10">
          <h2
            id="latest-review-heading"
            className="text-xs font-medium uppercase tracking-[0.16em] text-accent"
          >
            Latest review
          </h2>
          <article className="mt-3 rounded-2xl border border-[#ead8c7] bg-accent-soft p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Stars
                rating={restaurant.latestReview.rating}
                starClassName="h-[18px] w-[18px]"
              />
              <time
                dateTime={restaurant.latestReview.createdAt}
                className="text-xs text-muted"
              >
                {formatReviewDate(restaurant.latestReview.createdAt)}
              </time>
            </div>
            <p className="mt-4 text-[17px] leading-7 text-ink">
              {restaurant.latestReview.comment}
            </p>
          </article>
        </section>
      ) : (
        <section className="mt-10 rounded-2xl border border-dashed border-line px-6 py-8 text-center">
          <p className="text-base font-medium text-ink">No reviews yet</p>
          <p className="mt-1.5 text-sm leading-6 text-muted">
            Be the first to share what you thought.
          </p>
          <Link href={reviewHref} className={`mt-5 ${primaryLinkClass}`}>
            Write the first review
          </Link>
        </section>
      )}

      {restaurant.reviews.length > 0 ? (
        <section aria-labelledby="earlier-reviews-heading" className="mt-10">
          <h2
            id="earlier-reviews-heading"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted"
          >
            Earlier reviews
          </h2>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {restaurant.reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Stars rating={review.rating} />
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted"
                  >
                    {formatReviewDate(review.createdAt)}
                  </time>
                </div>
                <p className="mt-2.5 text-[15px] leading-7 text-ink">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hasReviews ? (
        <div className="mt-10">
          <Link
            href={reviewHref}
            className={`w-full sm:w-auto ${primaryLinkClass}`}
          >
            Write a review
          </Link>
        </div>
      ) : null}
    </main>
  );
}
