import { StarIcon } from "@/components/StarIcon";

const STARS = [1, 2, 3, 4, 5];

type StarsProps = {
  rating: number;
  className?: string;
  starClassName?: string;
};

export function Stars({
  rating,
  className = "",
  starClassName = "h-4 w-4",
}: StarsProps) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {STARS.map((star) => (
        <StarIcon
          key={star}
          filled={star <= rating}
          className={`${
            star <= rating ? "text-amber" : "text-star-empty"
          } ${starClassName}`}
        />
      ))}
    </span>
  );
}
