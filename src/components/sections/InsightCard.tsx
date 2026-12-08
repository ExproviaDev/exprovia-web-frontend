import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"
import { insightTag } from "@/config/insights"
import { isRemote } from "@/utils/image"
import type { Insight } from "@/types/api.types"

/** The homepage post card, linking to the published article. */
export function InsightCard({
  insight,
  className,
}: {
  insight: Insight
  className?: string
}) {
  return (
    <Link
      className={className ? `post glass ${className}` : "post glass"}
      data-reveal="fade"
      href={paths.insight(insight.slug)}
    >
      <div className={"pimg"}>
        <Image
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
          src={insight.cover.src}
          unoptimized={isRemote(insight.cover.src)}
          alt={""}
          loading={"lazy"}
        />
        <span className={`pill c-${insight.tone}`}>
          {insightTag(insight.category)}
        </span>
      </div>
      <div className={"pt"}>
        <b>{insight.title}</b>
        <p>{insight.excerpt}</p>
        {insight.readMinutes && (
          <small>{`${insight.readMinutes} min read`}</small>
        )}
      </div>
    </Link>
  )
}
