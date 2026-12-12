import Image from "next/image"
import type { Review } from "@/types/api.types"
import { isRemote } from "@/utils/image"

/**
 * A reviewer's round avatar: their photo or logo when the review has one,
 * otherwise the first letter of their name in the review's tone. Decorative:
 * the name is always written next to it.
 */
export function ReviewAvatar({
  review,
}: {
  review: Pick<Review, "name" | "tone" | "avatarUrl">
}) {
  return (
    <span className={`av c-${review.tone}`}>
      {review.avatarUrl ? (
        <Image
          src={review.avatarUrl}
          alt=""
          width={96}
          height={96}
          unoptimized={isRemote(review.avatarUrl)}
        />
      ) : (
        review.name.charAt(0).toUpperCase()
      )}
    </span>
  )
}
