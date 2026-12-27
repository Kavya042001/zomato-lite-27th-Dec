"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { StarIcon } from "@/components/StarIcon";
import { getApiError } from "@/lib/api-error";

const RATING_OPTIONS = [1, 2, 3, 4, 5];

export default function WriteReviewPage() {
  const router = useRouter();
  const params = useParams<{ restaurantId: string }>();
  const restaurantId = params.restaurantId;

  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;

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

        if (
          typeof data === "object" &&
          data !== null &&
          "name" in data &&
          typeof (data as { name?: unknown }).name === "string"
        ) {
          setRestaurantName((data as { name: string }).name);
        } else {
          setLoadError("Restaurant could not be loaded.");
        }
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

  const canSubmit =
    rating !== null && comment.trim().length > 0 && !isSubmitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating === null || comment.trim().length === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setSubmitError(getApiError(data) ?? "The review could not be submitted.");
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setSubmitError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
        <p className="text-base leading-7 text-muted">{loadError}</p>
      </main>
    );
  }

  if (restaurantName === null) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-12 sm:py-16">
        <p className="text-sm text-muted">Loading restaurant...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-12 sm:py-16">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">
          Write a review
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
          {restaurantName}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-10" noValidate>
        <fieldset disabled={isSubmitting}>
          <legend className="text-sm font-medium text-ink">Your rating</legend>
          <div className="mt-3 flex items-center gap-1">
            {RATING_OPTIONS.map((value) => {
              const selected = rating !== null && value <= rating;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  aria-pressed={selected}
                  className="cursor-pointer rounded-lg p-1.5 text-accent transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed"
                >
                  <StarIcon
                    filled={selected}
                    className="h-9 w-9 sm:h-10 sm:w-10"
                  />
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-2 text-sm text-muted">
            {rating === null ? "Tap a star to rate" : `${rating} of 5 selected`}
          </p>
        </fieldset>

        <div className="mt-8">
          <label
            htmlFor="comment"
            className="text-sm font-medium text-ink"
          >
            Your review
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={5}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What stood out?"
            disabled={isSubmitting}
            className="mt-3 block w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-base leading-7 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:opacity-60"
          />
        </div>

        {submitError ? (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-[#e8c4b5] bg-[#fdf3ee] px-4 py-3 text-sm leading-6 text-[#8f3a1c]"
          >
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-ink px-7 text-sm font-medium text-white transition-colors hover:bg-[#3a3129] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-[#d8d1c6] disabled:text-[#8a8177] sm:w-auto"
        >
          {isSubmitting ? "Submitting..." : "Submit review"}
        </button>
      </form>
    </main>
  );
}
