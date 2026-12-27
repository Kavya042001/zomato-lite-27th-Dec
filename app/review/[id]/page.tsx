"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function WriteReview() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((res) => res.json())
      .then((json) => (json.error ? setError(json.error) : setName(json.name)))
      .catch(() => setError("Could not load this page. Refresh to try again."));
  }, [id]);

  async function submit() {
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId: Number(id), rating, comment }),
      });
      if (res.ok) return router.push(`/restaurant/${id}`);
      setError((await res.json()).error);
    } catch {
      setError("Could not send your review. Try again.");
    }
    setSending(false);
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">{name || "Write a review"}</h1>
      <div className="mt-8 flex gap-2" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)}
            aria-label={`${n} stars`} aria-pressed={rating === n}
            className={`text-4xl ${n <= rating ? "text-accent" : "text-line"}`}>★</button>
        ))}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={5}
        aria-label="Comment" placeholder="How was it?"
        className="mt-6 w-full rounded-md border border-line bg-white p-3" />
      {error && <p className="mt-3 text-accent" role="alert">{error}</p>}
      <button onClick={submit} disabled={!rating || !comment.trim() || sending}
        className="mt-4 rounded-md bg-ink px-5 py-2.5 text-paper disabled:opacity-40">Submit</button>
    </>
  );
}
