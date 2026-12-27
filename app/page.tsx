import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <p className="text-sm text-muted">
        Zomato Lite
        <span aria-hidden="true" className="mx-2 text-line">
          /
        </span>
        <Link
          href="/restaurant/1"
          className="font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
        >
          Open Ludhiana Burrito
        </Link>
      </p>
    </main>
  );
}
