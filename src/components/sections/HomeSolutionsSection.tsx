import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import {
  SolutionShowcase,
  type ShowcaseItem,
} from "@/components/widgets/SolutionShowcase"
import { pages, paths } from "@/config/routes"
import type { HomeSolution } from "@/services/contentService"
import { isRemote, sizedImage } from "@/utils/image"
import { HomeMore, HomeSectionHead } from "./HomeSectionHead"
import styles from "./HomeSolutions.module.css"

const pad = (n: number) => String(n).padStart(2, "0")
/** The stage is a little over half the column; a card is most of a phone, half a tablet. */
const SIZES = {
  stage: "(min-width: 1328px) 680px, 50vw",
  card: "(min-width: 640px) 44vw, 82vw",
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/** A solution's 4:3 picture. */
function Picture({ src, sizes }: { src: string; sizes: string }) {
  return (
    <Image
      src={sizedImage(src, 1200)}
      alt=""
      width={1152}
      height={864}
      sizes={sizes}
      loading="lazy"
      unoptimized={isRemote(src)}
    />
  )
}

/** The solution in the list: a row on a desktop, a card below that. */
function Card({ solution, index }: { solution: HomeSolution; index: number }) {
  return (
    <article className={styles.card}>
      {solution.imageUrl && (
        <span className={styles.media}>
          <Picture src={solution.imageUrl} sizes={SIZES.card} />
        </span>
      )}
      <span className={styles.num} aria-hidden="true">
        {pad(index + 1)}
      </span>
      <span className={styles.icon} aria-hidden="true">
        <ServiceIcon
          name={solution.icon}
          iconUrl={solution.iconUrl}
          size={20}
        />
      </span>
      <h3 className={styles.name}>
        <Link href={paths.solution(solution.slug)} className={styles.link}>
          {solution.name}
        </Link>
      </h3>
      <span className={styles.badge}>{solution.badge}</span>
      <p className={styles.text}>{solution.summary}</p>
      <span className={styles.go} aria-hidden="true">
        <span>Explore solution</span>
        <Arrow />
      </span>
    </article>
  )
}

/** The solution's picture on the stage, or its icon when it has none. */
function Shot({ solution }: { solution: HomeSolution }) {
  return solution.imageUrl ? (
    <Picture src={solution.imageUrl} sizes={SIZES.stage} />
  ) : (
    <span className={styles.blank}>
      <ServiceIcon name={solution.icon} iconUrl={solution.iconUrl} size={72} />
    </span>
  )
}

/** Under the picture: the group, the name, the summary and the way in. */
function Caption({ solution }: { solution: HomeSolution }) {
  return (
    <>
      <div className={styles.capText}>
        <p className={styles.kicker}>{solution.badge}</p>
        <p className={styles.capTitle}>{solution.name}</p>
        <p className={styles.sum}>{solution.summary}</p>
      </div>
      <Link
        href={paths.solution(solution.slug)}
        className={`btn pri sm ${styles.explore}`}
        tabIndex={-1}
      >
        Explore
        <Arrow />
      </Link>
    </>
  )
}

/**
 * Homepage "Solutions": the solutions of the featured groups from the API,
 * six at most (getHomeSolutions). On a desktop a numbered list beside a
 * stage with the picture and summary of the solution in use
 * (SolutionShowcase); below 1024px a row of cards to swipe. Hidden when the
 * API has none.
 */
export function HomeSolutionsSection({
  solutions,
}: {
  solutions: readonly HomeSolution[]
}) {
  if (!solutions.length) return null
  const items: ShowcaseItem[] = solutions.map((solution, index) => ({
    slug: solution.slug,
    card: <Card solution={solution} index={index} />,
    shot: <Shot solution={solution} />,
    caption: <Caption solution={solution} />,
  }))
  return (
    <section
      className={`sec ${styles.section}`}
      id="solutions"
      aria-labelledby="h-sol"
    >
      <div className="wrap">
        <HomeSectionHead
          id="h-sol"
          kick="Solutions"
          title="Solutions for your"
          accent="industry and goals"
          lede="Choose your industry or the result you are after to see the problems we solve, what we build and how we deliver it."
          href={pages.solutions}
          label="View all solutions"
        />
        <SolutionShowcase items={items} />
        <HomeMore href={pages.solutions} label="View all solutions" />
      </div>
    </section>
  )
}
