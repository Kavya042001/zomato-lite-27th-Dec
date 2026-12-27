"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftIcon,
  MapPinIcon,
  PencilIcon,
} from "@/components/Icons";

function restaurantIdFromPath(pathname: string): string {
  const match = pathname.match(/\/(?:restaurant|review)\/([^/]+)/);
  return match ? match[1] : "1";
}

export function SiteHeader() {
  const pathname = usePathname() ?? "";
  const isReviewPage = pathname.startsWith("/review/");
  const restaurantId = restaurantIdFromPath(pathname);
  const restaurantHref = `/restaurant/${restaurantId}`;
  const reviewHref = `/review/${restaurantId}`;

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          href={restaurantHref}
          aria-label="Zomato Lite home"
          className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-brand text-lg font-black leading-none text-white shadow-[0_8px_18px_-8px_rgba(226,55,68,0.95)] transition-transform group-hover:-rotate-6">
            z
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[22px] font-extrabold leading-none tracking-[-0.045em] text-brand">
              zomato
            </span>
            <span className="hidden rounded-full bg-brand-soft px-2 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.14em] text-brand sm:inline-block">
              lite
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-muted md:flex">
          <MapPinIcon className="h-4 w-4 text-brand" />
          Ludhiana, Punjab
        </div>

        {isReviewPage ? (
          <Link
            href={restaurantHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink transition hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Back to restaurant</span>
            <span className="sm:hidden">Back</span>
          </Link>
        ) : (
          <Link
            href={reviewHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgba(226,55,68,0.95)] transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-5"
          >
            <PencilIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Write a review</span>
            <span className="sm:hidden">Review</span>
          </Link>
        )}
      </div>
    </header>
  );
}
