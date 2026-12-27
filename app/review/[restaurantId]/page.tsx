"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  MapPinIcon,
  SparklesIcon,
  UtensilsIcon,
} from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StarIcon } from "@/components/StarIcon";
import { getApiError } from "@/lib/api-error";

const RATING_OPTIONS = [1, 2, 3, 4, 5];

const RATING_LABELS: Record<number, string> = {
  1: "Not for me",
  2: "Could be better",
  3: "It was okay",
  4: "Really good",
  5: "Loved it!",
};

type RestaurantInfo = {
  name: string;
  cuisine: string;
  area: string;
};

export default function WriteReviewPage() {
  const router = useRouter();
  const params = useParams<{ restaurantId: string }>();
  const restaurantId = params.restaurantId;

  const [restaurant, setRestaurant] = useState<RestaurantInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

        if (
          typeof data === "object" &&
          data !== null &&
          "name" in data &&
          "cuisine" in data &&
          "area" in data &&
          typeof (data as { name?: unknown }).name === "string" &&
          typeof (data as { cuisine?: unknown }).cuisine === "string" &&
          typeof (data as { area?: unknown }).area === "string"
        ) {
          setRestaurant({
            name: (data as { name: string }).name,
            cuisine: (data as { cuisine: string }).cuisine,
            area: (data as { area: string }).area,
          });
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
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
            <UtensilsIcon className="h-9 w-9" />
          </div>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
            Review unavailable
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            We couldn&apos;t find that restaurant
          </h1>
          <p
            role="alert"
            className="mt-3 max-w-md text-base leading-7 text-muted"
          >
            {loadError}
          </p>
          <Link
            href="/restaurant/1"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(226,55,68,0.95)] transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Back to Ludhiana Burrito
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (restaurant === null) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main
          aria-busy="true"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <p role="status" className="sr-only">
            Loading restaurant...
          </p>
          <div className="h-[440px] animate-pulse rounded-[28px] bg-[#f1e3da] lg:h-[660px]" />
        </main>
      </div>
    );
  }

  const previewRating = hoveredRating ?? rating ?? 0;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_34px_80px_-44px_rgba(90,30,10,0.5)] ring-1 ring-black/[0.04] lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
          {/* Appetite panel */}
          <aside className="relative min-h-[300px] overflow-hidden sm:min-h-[360px] lg:min-h-[668px]">
            <Image
              src="/images/review-side.jpg"
              alt="Close-up of a golden burrito cut open with rice, beans, guacamole and melted cheese, served with lime and creamy dip on a green plate"
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#160c08] via-[#160c08]/35 to-black/10"
            />
            <div className="absolute left-5 top-5 sm:left-7 sm:top-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.6)]">
                <SparklesIcon className="h-3.5 w-3.5" />
                Rate your meal
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 lg:p-9">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-white/65">
                You&apos;re reviewing
              </p>
              <p className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-4xl">
                {restaurant.name}
              </p>
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-white/85">
                <span>{restaurant.cuisine}</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/50" />
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon className="h-4 w-4 text-[#ffb3a1]" />
                  {restaurant.area}, Ludhiana
                </span>
              </p>
              <p className="mt-4 hidden max-w-sm text-sm leading-6 text-white/75 sm:block">
                Your honest words help the next hungry person in Ludhiana
                decide what to order.
              </p>
            </div>
          </aside>

          {/* Review form */}
          <section className="px-5 py-7 sm:px-9 sm:py-10 lg:flex lg:flex-col lg:justify-center lg:px-12 lg:py-12">
            <Link
              href={`/restaurant/${restaurantId}`}
              className="inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-bold text-muted transition hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to restaurant
            </Link>

            <h1 className="mt-5 text-[32px] font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[40px]">
              How was your meal?
            </h1>
            <p className="mt-2.5 text-[15px] leading-6 text-muted">
              Give {restaurant.name} a star rating and tell people what stood
              out.
            </p>

            <form onSubmit={handleSubmit} className="mt-7" noValidate>
              <fieldset disabled={isSubmitting}>
                <legend className="text-sm font-bold text-ink">
                  Your rating
                </legend>
                <div className="mt-3 rounded-[22px] border border-line bg-gradient-to-br from-[#fffaf6] to-brand-soft/60 px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                    <div
                      role="group"
                      aria-label="Choose a star rating"
                      className="flex items-center gap-0.5 sm:gap-1.5"
                      onMouseLeave={() => setHoveredRating(null)}
                    >
                      {RATING_OPTIONS.map((value) => {
                        const isActive = value <= previewRating;
                        const isSelected = rating !== null && value <= rating;

                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            onMouseEnter={() => setHoveredRating(value)}
                            onFocus={() => setHoveredRating(value)}
                            onBlur={() => setHoveredRating(null)}
                            aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                            aria-pressed={isSelected}
                            className={`cursor-pointer rounded-xl p-1 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand active:scale-95 disabled:cursor-not-allowed disabled:hover:scale-100 sm:p-1.5 ${
                              isActive ? "text-amber" : "text-star-empty"
                            }`}
                          >
                            <StarIcon
                              filled={isActive}
                              className="h-8 w-8 min-[360px]:h-10 min-[360px]:w-10 sm:h-12 sm:w-12"
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="min-w-[108px]">
                      <p
                        aria-live="polite"
                        className="text-[15px] font-extrabold text-ink"
                      >
                        {rating === null ? "Tap a star" : RATING_LABELS[rating]}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-muted">
                        {rating === null
                          ? "1 to 5 stars"
                          : `${rating} of 5 selected`}
                      </p>
                    </div>
                  </div>
                </div>
              </fieldset>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="comment" className="text-sm font-bold text-ink">
                    Your review
                  </label>
                  <span className="text-xs font-medium text-muted">
                    Honest, kind, helpful
                  </span>
                </div>
                <textarea
                  id="comment"
                  name="comment"
                  rows={4}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="The burrito was loaded with… what stood out? How was the service?"
                  disabled={isSubmitting}
                  className="mt-3 block w-full resize-none rounded-[22px] border border-line bg-[#fffdfb] px-4 py-3.5 text-base leading-7 text-ink shadow-[inset_0_1px_2px_rgba(80,30,10,0.04)] outline-none transition placeholder:text-muted/55 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 disabled:opacity-60"
                />
              </div>

              {submitError ? (
                <p
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#fecdd3] bg-brand-soft px-4 py-3.5 text-sm font-semibold leading-6 text-[#9f1239]"
                >
                  <AlertCircleIcon className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                  <span>{submitError}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={!canSubmit}
                className="group mt-6 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand to-[#ff6b4a] px-7 text-base font-extrabold text-white shadow-[0_20px_38px_-16px_rgba(226,55,68,0.85)] transition hover:brightness-105 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:from-[#efe5de] disabled:to-[#efe5de] disabled:text-[#a3958b] disabled:shadow-none"
              >
                {isSubmitting ? "Posting your review..." : "Post review"}
                {isSubmitting ? null : (
                  <ArrowRightIcon className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" />
                )}
              </button>
              <p className="mt-3.5 text-center text-xs font-medium text-muted">
                Your review appears on {restaurant.name}&apos;s page the moment
                you post it.
              </p>
            </form>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
