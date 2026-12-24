"use client"

import { useCallback, useRef } from "react"
import { CaseStudyCard } from "@/components/sections/CaseStudyCard"
import {
  fetchListPage,
  itemProps,
  LoadMoreFooter,
  SkeletonItems,
  useArrival,
  useCursorList,
} from "@/components/ui/LoadMore"
import type { CaseStudySummary, CursorPage } from "@/types/api.types"
import styles from "@/components/sections/CaseStudiesPage.module.css"

const slugOf = (study: CaseStudySummary) => study.slug

/**
 * The /case-studies grid, a page at a time. The first page comes from the
 * server; "Load more" brings the next through /api/case-studies (the site
 * key stays on the server). While it loads, placeholder cards hold the
 * place; the new cards then rise in one after another.
 */
export function CaseStudyList({
  initial,
  total,
}: {
  initial: CursorPage<CaseStudySummary>
  /** How many case studies are published. */
  total: number
}) {
  const grid = useRef<HTMLUListElement>(null)
  const load = useCallback(
    (cursor: string) =>
      fetchListPage<CaseStudySummary>(
        `/api/case-studies?${new URLSearchParams({ cursor })}`,
      ),
    [],
  )
  const { items, cursor, loading, failed, firstNew, loadMore } = useCursorList(
    initial,
    load,
    slugOf,
  )
  useArrival(grid, firstNew, items.length)
  const shown = Math.max(total, items.length)

  return (
    <>
      <ul
        ref={grid}
        className={`${styles.grid} m-slide`}
        data-reveal-group
        aria-busy={loading || undefined}
      >
        {items.map((study, index) => (
          <li key={study.slug} {...itemProps(index, firstNew)}>
            <CaseStudyCard study={study} index={index} />
          </li>
        ))}
        {loading && <SkeletonItems count={3} media />}
      </ul>
      <LoadMoreFooter
        status={
          cursor !== null || firstNew !== null ? (
            <>
              Showing <b>{items.length}</b> of <b>{shown}</b> case studies
            </>
          ) : undefined
        }
        hasMore={cursor !== null}
        loading={loading}
        failed={failed}
        onLoadMore={() => void loadMore()}
        label="Load more case studies"
        more={Math.min(shown - items.length, 9) || undefined}
      />
    </>
  )
}
