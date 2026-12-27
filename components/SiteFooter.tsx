import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#1d1514] text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand text-base font-black leading-none text-white">
              z
            </span>
            <span className="text-xl font-extrabold tracking-[-0.04em]">
              zomato<span className="text-brand">.</span>lite
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">
            Real reviews, honest cravings. Every rating and review on this
            page is fetched live, straight from the kitchen.
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-bold text-white/75"
        >
          <Link
            href="/restaurant/1"
            className="transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Ludhiana Burrito
          </Link>
          <Link
            href="/review/1"
            className="transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Write a review
          </Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Zomato Lite · Made for hungry people in Ludhiana.</p>
          <p>Ratings are never stored — they&apos;re computed from reviews every time.</p>
        </div>
      </div>
    </footer>
  );
}
