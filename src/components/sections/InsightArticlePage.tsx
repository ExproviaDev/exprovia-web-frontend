import Image from "next/image"
import Link from "next/link"
import { anchors, pages } from "@/config/routes"
import { InlineText } from "@/components/ui/InlineText"
import { isRemote, sizedImage } from "@/utils/image"
import type { Insight, InsightBlock } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { InsightCard } from "./InsightCard"
import { Arrow, formatDate } from "./InsightsPage"
import styles from "./InsightsPage.module.css"
import shared from "./WorkPage.module.css"

function Block({ block }: { block: InsightBlock }) {
  switch (block.type) {
    case "heading":
      return block.level === 3 ? (
        <h3 id={block.id}>{block.text}</h3>
      ) : (
        <h2 id={block.id}>{block.text}</h2>
      )
    case "paragraph":
      return (
        <p>
          <InlineText text={block.text} />
        </p>
      )
    case "list": {
      const List = block.ordered ? "ol" : "ul"
      return (
        <List>
          {block.items.map((item, index) => (
            <li key={index}>
              <InlineText text={item} />
            </li>
          ))}
        </List>
      )
    }
    case "callout":
      return (
        <aside className={styles.callout}>
          {block.title && <b>{block.title}</b>}
          <p>
            <InlineText text={block.text} />
          </p>
        </aside>
      )
    case "image":
      return (
        <figure className={styles.bodyImage}>
          {/* eslint-disable-next-line @next/next/no-img-element -- dashboard pictures come from Cloudinary at any size */}
          <img
            src={sizedImage(block.src, 1400)}
            alt={block.alt}
            loading="lazy"
          />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      )
    case "table":
      return (
        <div className={styles.tableWrap}>
          <table>
            {block.header.length > 0 && (
              <thead>
                <tr>
                  {block.header.map((cell, index) => (
                    <th key={index} scope="col">
                      <InlineText text={cell} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, index) => (
                    <td key={index}>
                      <InlineText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case "code":
      return (
        <pre className={styles.code} data-language={block.language}>
          <code>{block.code}</code>
        </pre>
      )
    case "quote":
      return (
        <figure className={styles.quote}>
          <blockquote>
            <p>{block.text}</p>
          </blockquote>
          {block.cite && <figcaption>— {block.cite}</figcaption>}
        </figure>
      )
  }
}

export function InsightArticlePage({
  insight,
  related,
}: {
  insight: Insight
  related: readonly Insight[]
}) {
  // Table of contents: the main (level 2) headings, then the FAQ.
  const toc = [
    ...insight.body.filter(
      (block): block is Extract<InsightBlock, { type: "heading" }> =>
        block.type === "heading" && block.level === 2,
    ),
    ...(insight.faqs.length > 0
      ? [{ id: "faq", text: "Frequently asked questions" }]
      : []),
  ]
  const initials = insight.author.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section
        className={cn(shared.hero, styles.articleHero)}
        aria-labelledby="article-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={pages.insights}>Insights</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className={styles.crumbCurrent}>
                {insight.title}
              </li>
            </ol>
          </nav>
          <header className={styles.articleHead}>
            <div className={styles.metaRow}>
              <span className={`pill c-${insight.tone}`}>{insight.tag}</span>
              {insight.readMinutes && (
                <span>{insight.readMinutes} min read</span>
              )}
            </div>
            <h1 id="article-title">{insight.title}</h1>
            <p className={styles.dek}>{insight.excerpt}</p>
            <div className={styles.byline}>
              <span className={styles.avatar} aria-hidden="true">
                {initials}
              </span>
              <div>
                <b>{insight.author.name}</b>
                <span>
                  {insight.author.role} ·{" "}
                  <time dateTime={insight.publishedAt}>
                    {formatDate(insight.publishedAt)}
                  </time>
                  {insight.updatedAt && (
                    <>
                      {" "}
                      · Updated{" "}
                      <time dateTime={insight.updatedAt}>
                        {formatDate(insight.updatedAt)}
                      </time>
                    </>
                  )}
                </span>
              </div>
            </div>
          </header>
          {insight.cover && (
            <figure className={styles.cover}>
              {/* Shown whole, at its own shape: a fixed frame crops it. */}
              <Image
                width={1600}
                height={900}
                preload
                sizes="(max-width: 1240px) 92vw, 1160px"
                src={sizedImage(insight.cover.src, 2400)}
                unoptimized={isRemote(insight.cover.src)}
                alt={insight.cover.alt}
              />
            </figure>
          )}
        </div>
      </section>

      <section className={styles.bodySection} aria-label="Article">
        <div className="wrap">
          <div className={styles.layout}>
            {toc.length > 0 && (
              <aside className={styles.aside}>
                <nav aria-label="On this page" className={styles.toc}>
                  <b>On this page</b>
                  <ol>
                    {toc.map(({ id, text }) => (
                      <li key={id}>
                        <a href={`#${id}`}>{text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <Link
                  className={cn("btn pri", styles.asideCta)}
                  href={anchors.contact}
                >
                  Talk to an expert <Arrow />
                </Link>
              </aside>
            )}
            <article className={styles.prose}>
              {insight.takeaways.length > 0 && (
                <section
                  className={cn("glass", styles.takeaways)}
                  aria-labelledby="takeaways-title"
                >
                  <h2 id="takeaways-title">Key takeaways</h2>
                  <ul>
                    {insight.takeaways.map((item) => (
                      <li key={item}>
                        <svg
                          aria-hidden="true"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                        >
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                        <span>
                          <InlineText text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {insight.body.map((block, index) => (
                <Block key={index} block={block} />
              ))}
              {insight.faqs.length > 0 && (
                <section className={styles.faqs} aria-labelledby="faq">
                  <h2 id="faq">Frequently asked questions</h2>
                  <div className="faq-l glass">
                    {insight.faqs.map(({ question, answer }) => (
                      <details key={question}>
                        <summary>{question}</summary>
                        <p>
                          <InlineText text={answer} />
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}
              <footer className={styles.articleFoot}>
                <Link href={pages.insights} className={styles.backLink}>
                  <span aria-hidden="true">←</span> All insights
                </Link>
              </footer>
            </article>
          </div>
        </div>
      </section>

      <section
        className={cn("sec", shared.measureSection)}
        aria-labelledby="article-cta-title"
      >
        <div className="wrap">
          <div className={cn(shared.measure, styles.cta)} data-reveal="fade">
            <div className={shared.measureCopy}>
              <span className={shared.measureEyebrow}>
                Put this into practice
              </span>
              <h2 id="article-cta-title">
                Not sure where AI fits in your business?
              </h2>
              <p>
                Book a free consultation. We will look at your workflows and
                tell you honestly where AI will pay off, and where it won’t.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <Link className="btn pri lg" href={anchors.contact}>
                Book a free consultation <Arrow />
              </Link>
              <Link
                className={cn("btn lg", styles.ctaGhost)}
                href={anchors.sprint}
              >
                About the Discovery Sprint
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section
          className={cn("sec", styles.articles)}
          aria-labelledby="related-title"
        >
          <div className="wrap">
            <div className="sh" data-reveal="rise">
              <div>
                <span className="kick">Keep reading</span>
                <h2 id="related-title">Related insights.</h2>
              </div>
              <Link className="btn ghost" href={pages.insights}>
                All articles <Arrow />
              </Link>
            </div>
            <div className="g3" data-reveal-group>
              {related.map((item) => (
                <InsightCard key={item.slug} insight={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
