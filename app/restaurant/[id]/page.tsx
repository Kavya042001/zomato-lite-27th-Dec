"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  FlameIcon,
  MapPinIcon,
  PencilIcon,
  SparklesIcon,
  UtensilsIcon,
} from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StarIcon } from "@/components/StarIcon";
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

type MenuHighlight = {
  name: string;
  description: string;
  price: string;
  image: string;
  vegetarian: boolean;
  tag?: string;
};

// Purely decorative menu highlights so the page feels like a place you would
// love to order from. Every rating, review and relative time still comes from
// the API; nothing on this list is used for maths.
const MENU_HIGHLIGHTS: MenuHighlight[] = [
  {
    name: "Keema Burrito",
    description: "Slow-cooked keema, mint chutney and herbed rice in a charred tortilla.",
    price: "₹239",
    image: "/images/dish-keema-burrito.jpg",
    vegetarian: false,
    tag: "Bestseller",
  },
  {
    name: "Tandoori Chicken Wrap",
    description: "Smoky tandoori chicken, crunchy slaw and tangy mayo.",
    price: "₹219",
    image: "/images/dish-tandoori-wrap.jpg",
    vegetarian: false,
  },
  {
    name: "Chana Chaat Wrap",
    description: "Spiced chickpeas, avocado, onion salad and a squeeze of lime.",
    price: "₹169",
    image: "/images/dish-chana-wrap.jpg",
    vegetarian: true,
    tag: "Must try",
  },
  {
    name: "Protein Power Bowl",
    description: "Boiled eggs, grilled paneer, sweetcorn and greens over rice.",
    price: "₹199",
    image: "/images/dish-grain-bowl.jpg",
    vegetarian: false,
  },
];

function FoodTypeBadge({ vegetarian }: { vegetarian: boolean }) {
  return (
    <span
      title={vegetarian ? "Vegetarian" : "Contains egg or meat"}
      className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border-2 bg-white ${
        vegetarian ? "border-leaf" : "border-[#a3452a]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${
          vegetarian ? "bg-leaf" : "bg-[#a3452a]"
        }`}
      />
      <span className="sr-only">
        {vegetarian ? "Vegetarian" : "Non-vegetarian"}
      </span>
    </span>
  );
}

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
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
            <UtensilsIcon className="h-9 w-9" />
          </div>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
            Table not found
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            We couldn&apos;t serve that page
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
          <div className="h-[320px] animate-pulse rounded-[28px] bg-[#f1e3da] sm:h-[400px] lg:h-[460px]" />
          <div className="mx-3 -mt-12 h-28 animate-pulse rounded-[26px] border border-white bg-white/90 shadow-sm sm:mx-6" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-3xl bg-[#f1e3da]"
              />
            ))}
          </div>
        </main>
      </div>
    );
  }

  const reviewHref = `/review/${restaurantId}`;
  const latestReview = restaurant.latestReview;
  const hasReviews = latestReview !== null;
  const hasRating = restaurant.averageRating !== null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        {/* Cover hero */}
        <section
          aria-label={`${restaurant.name} cover`}
          className="relative overflow-hidden rounded-[28px] bg-[#231a15] shadow-[0_30px_70px_-36px_rgba(110,35,15,0.55)]"
        >
          <div className="relative h-[320px] sm:h-[400px] lg:h-[460px]">
            <Image
              src="/images/hero-burrito.jpg"
              alt="A golden burrito sliced open to reveal spiced rice, beans, guacamole and melted cheese, served on a green plate with lime and creamy dip"
              fill
              priority
              sizes="(min-width: 1152px) 1088px, 100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#170d09]/90 via-[#170d09]/30 to-black/25"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand/40 blur-3xl"
            />

            <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2 sm:left-7 sm:top-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow-sm backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" />
                </span>
                Open now
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                <FlameIcon className="h-3.5 w-3.5" />
                Ludhiana&apos;s burrito fix
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 pb-14 sm:p-8 sm:pb-16">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-white/65">
                Fresh wraps · Big flavours
              </p>
              <h1 className="mt-2 text-[34px] font-extrabold leading-[1.02] tracking-[-0.045em] text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
                {restaurant.name}
              </h1>
              <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm font-semibold text-white/85">
                <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
                  {restaurant.cuisine}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
                  <MapPinIcon className="h-4 w-4 text-[#ffb3a1]" />
                  {restaurant.area}, Ludhiana
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Rating summary bar */}
        <section
          aria-label="Rating summary"
          className="relative z-10 mx-3 -mt-10 rounded-[26px] border border-white bg-white/95 p-4 shadow-[0_24px_50px_-28px_rgba(80,25,10,0.45)] backdrop-blur sm:mx-6 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-[64px] w-[64px] shrink-0 flex-col items-center justify-center rounded-2xl bg-leaf text-white shadow-[0_12px_24px_-12px_rgba(36,150,62,0.95)]">
                <span className="flex items-center gap-1 text-xl font-extrabold leading-none">
                  {hasRating ? restaurant.averageRating : "—"}
                  <StarIcon className="h-4 w-4" />
                </span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white/80">
                  out of 5
                </span>
              </div>
              <div>
                <p className="text-base font-extrabold tracking-[-0.01em] text-ink">
                  {hasRating ? "Rated by real foodies" : "No ratings yet"}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {restaurant.totalReviews}{" "}
                  {restaurant.totalReviews === 1 ? "review" : "reviews"}
                  {hasRating
                    ? " · Computed live from every review"
                    : " · Be the first to rate"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <a
                href="#reviews"
                className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {hasReviews ? "Read reviews" : "See reviews"}
              </a>
              <Link
                href={reviewHref}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand to-[#ff6b4a] px-5 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(226,55,68,0.95)] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <PencilIcon className="h-4 w-4" />
                Write a review
              </Link>
            </div>
          </div>
        </section>

        {/* Fan favourites */}
        <section aria-labelledby="favourites-heading" className="mt-12 sm:mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
                The menu
              </p>
              <h2
                id="favourites-heading"
                className="mt-2 text-[26px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
              >
                Fan favourites
              </h2>
              <p className="mt-1.5 text-sm text-muted sm:text-[15px]">
                A little taste of what people keep coming back for.
              </p>
            </div>
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-muted shadow-sm sm:inline-flex">
              <FlameIcon className="h-4 w-4 text-brand" />
              Chef&apos;s picks
            </span>
          </div>

          <div className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
            {MENU_HIGHLIGHTS.map((dish) => (
              <article
                key={dish.name}
                className="group relative w-[232px] shrink-0 snap-start overflow-hidden rounded-[24px] bg-white shadow-[0_18px_40px_-28px_rgba(80,25,10,0.5)] ring-1 ring-black/[0.04] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_45px_-24px_rgba(180,50,30,0.45)] md:w-auto"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={dish.image}
                    alt={dish.name}
                    fill
                    sizes="(min-width: 1024px) 260px, (min-width: 768px) 45vw, 232px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <FoodTypeBadge vegetarian={dish.vegetarian} />
                    {dish.tag ? (
                      <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand shadow-sm">
                        {dish.tag}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[15px] font-extrabold leading-snug tracking-[-0.01em] text-ink">
                      {dish.name}
                    </h3>
                    <span className="shrink-0 text-[15px] font-extrabold text-ink">
                      {dish.price}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-5 text-muted">
                    {dish.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted/80">
            Just a taste of the menu — this app is all about the reviews.
          </p>
        </section>

        {/* Reviews */}
        <section
          id="reviews"
          aria-labelledby="reviews-heading"
          className="mt-14 scroll-mt-24 sm:mt-20"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
                Reviews
              </p>
              <h2
                id="reviews-heading"
                className="mt-2 text-[26px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
              >
                What foodies are saying
              </h2>
            </div>
            {hasReviews ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-muted shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {restaurant.totalReviews}{" "}
                {restaurant.totalReviews === 1 ? "review" : "reviews"} in total
              </span>
            ) : null}
          </div>

          {latestReview === null ? (
            <div className="mt-6 overflow-hidden rounded-[28px] border border-dashed border-[#efc9c0] bg-gradient-to-br from-brand-soft via-white to-[#fff7ec] px-6 py-12 text-center sm:px-10 sm:py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-amber shadow-[0_14px_30px_-16px_rgba(180,80,20,0.5)]">
                <StarIcon className="h-8 w-8" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                No reviews yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">
                Be the first to share what you thought — your review will show
                up here straight away.
              </p>
              <Link
                href={reviewHref}
                className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand to-[#ff6b4a] px-7 text-sm font-bold text-white shadow-[0_16px_30px_-14px_rgba(226,55,68,0.95)] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <PencilIcon className="h-4 w-4" />
                Write the first review
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              <div>
                {/* Latest review */}
                <article className="relative overflow-hidden rounded-[28px] border border-[#ffd6da] bg-gradient-to-br from-brand-soft via-[#fffaf8] to-[#fff4e8] p-5 shadow-[0_24px_50px_-34px_rgba(160,40,30,0.5)] sm:p-7">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -top-10 select-none text-[150px] font-black leading-none text-brand/[0.08]"
                  >
                    &rdquo;
                  </span>
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_10px_18px_-10px_rgba(226,55,68,0.9)]">
                      <SparklesIcon className="h-3.5 w-3.5" />
                      Latest review
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-brand-dark shadow-sm">
                      <ClockIcon className="h-3.5 w-3.5" />
                      <time dateTime={latestReview.createdAt}>
                        {latestReview.timeAgo}
                      </time>
                    </span>
                  </div>

                  <div className="relative mt-5 flex items-center gap-3">
                    <Stars
                      rating={latestReview.rating}
                      starClassName="h-[22px] w-[22px]"
                    />
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                      {latestReview.rating} out of 5
                    </span>
                  </div>

                  <p className="relative mt-4 text-xl font-semibold leading-8 tracking-[-0.015em] text-ink sm:text-2xl sm:leading-9">
                    &ldquo;{latestReview.comment}&rdquo;
                  </p>

                  <p className="relative mt-5 text-xs font-medium text-muted">
                    Posted on{" "}
                    <time dateTime={latestReview.createdAt}>
                      {formatReviewDate(latestReview.createdAt)}
                    </time>
                  </p>
                </article>

                {restaurant.reviews.length > 0 ? (
                  <div className="mt-8">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">
                        Earlier reviews
                      </h3>
                      <span aria-hidden="true" className="h-px flex-1 bg-line" />
                    </div>
                    <ul className="mt-4 grid gap-4">
                      {restaurant.reviews.map((review) => (
                        <li key={review.id}>
                          <article className="rounded-[24px] bg-white p-5 shadow-[0_18px_40px_-34px_rgba(80,25,10,0.5)] ring-1 ring-black/[0.04] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_45px_-30px_rgba(180,50,30,0.4)] sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                              <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center gap-1 rounded-lg bg-leaf px-2 py-1 text-[13px] font-extrabold leading-none text-white">
                                  {review.rating}
                                  <StarIcon className="h-3.5 w-3.5" />
                                </span>
                                <Stars
                                  rating={review.rating}
                                  starClassName="h-3.5 w-3.5"
                                />
                              </div>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-dark">
                                <ClockIcon className="h-3.5 w-3.5" />
                                <time dateTime={review.createdAt}>
                                  {review.timeAgo}
                                </time>
                              </span>
                            </div>
                            <p className="mt-3.5 text-[15px] leading-7 text-ink/90 sm:text-base">
                              {review.comment}
                            </p>
                            <p className="mt-3 text-xs font-medium text-muted">
                              Posted on{" "}
                              <time dateTime={review.createdAt}>
                                {formatReviewDate(review.createdAt)}
                              </time>
                            </p>
                          </article>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              {/* Write-a-review prompt */}
              <aside className="lg:sticky lg:top-24">
                <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand via-[#ee4a4f] to-[#ff7a45] p-6 text-white shadow-[0_28px_55px_-28px_rgba(226,55,68,0.7)] sm:p-7">
                  <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-[#ffb100]/30 blur-2xl"
                  />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] backdrop-blur">
                      <PencilIcon className="h-3.5 w-3.5" />
                      Your turn
                    </span>
                    <h3 className="mt-4 text-[26px] font-extrabold leading-[1.12] tracking-[-0.03em] sm:text-[28px]">
                      Tried the burrito?
                      <br />
                      Tell it like it is.
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-white/85">
                      One tap, a few honest words — help the next hungry person
                      in Ludhiana order with confidence.
                    </p>
                    <ul className="mt-5 space-y-2 text-sm font-semibold text-white/90">
                      <li className="flex items-center gap-2">
                        <CheckIcon className="h-4 w-4 shrink-0" />
                        Shown on this page instantly
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckIcon className="h-4 w-4 shrink-0" />
                        No account needed
                      </li>
                    </ul>
                    <Link
                      href={reviewHref}
                      className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-extrabold text-brand shadow-[0_16px_30px_-16px_rgba(60,10,10,0.6)] transition hover:-translate-y-0.5 hover:bg-[#fff6f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Write a review
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                    <p className="mt-3 text-center text-xs font-medium text-white/75">
                      Takes less than a minute
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
