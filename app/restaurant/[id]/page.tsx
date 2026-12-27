"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Review = { id: number; rating: number; comment: string; createdAt: string };
type Data = {
  name: string; cuisine: string; area: string;
  averageRating: number | null; totalReviews: number;
  latestReview: Review | null; reviews: Review[];
};

function Item({ r }: { r: Review }) {
  return (
    <>
      <p className="break-words">{r.comment}</p>
      <p className="mt-1 text-sm text-muted">
        {r.rating} out of 5, {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
      </p>
    </>
  );
}

export default function Restaurant() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then(async (res) => {
        const json = await res.json();
        if (res.ok) setData(json);
        else setError(json.error);
      })
      .catch(() => setError("Could not load this page. Refresh to try again."));
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!data) return <p className="text-muted">Loading</p>;

  return (
    <>
      <h1 className="text-2xl font-semibold">{data.name}</h1>
      <p className="text-sm text-muted">{data.cuisine}, {data.area}</p>

      {data.latestReview ? (
        <>
          <p className="mt-10">
            <span className="text-8xl font-semibold tracking-tight">{data.averageRating}</span>
            <span className="ml-3 text-sm text-muted">stars, reviews: {data.totalReviews}</span>
          </p>
          <section className="mt-10 rounded-md border-l-2 border-accent bg-white p-5">
            <h2 className="mb-2 text-sm text-accent">Latest review</h2>
            <Item r={data.latestReview} />
          </section>
          <ul className="mt-6 divide-y divide-line">
            {data.reviews.map((r) => (
              <li key={r.id} className="py-4"><Item r={r} /></li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-10">No reviews yet. Be the first to say how it was.</p>
      )}

      <Link href={`/review/${id}`} className="mt-8 inline-block text-accent underline">Write a review</Link>
    </>
  );
}
