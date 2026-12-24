"use client"

import { useCallback, useRef, type ReactNode } from "react"
import {
  categoryCardClass,
  ServiceCategoryCardBody,
} from "@/components/sections/ServiceCategoryCard"
import {
  fetchListPage,
  itemProps,
  LoadMoreFooter,
  SkeletonItems,
  useArrival,
  useCursorList,
} from "@/components/ui/LoadMore"
import type { CursorPage, ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "@/components/sections/ServicesOverviewPage.module.css"

const idOf = (pillar: ServicePillar) => pillar.id

/**
 * The capability cards on /services, a page at a time. The first page comes
 * from the server; "Load more" brings the next through
 * /api/service-categories (the site key stays on the server). Icons are
 * drawn on the server for every category and passed in by id.
 */
export function ServiceCategoryList({
  initial,
  total,
  icons,
  fallbackIcon,
}: {
  initial: CursorPage<ServicePillar>
  /** How many categories there are. */
  total: number
  /** Each category's icon, drawn on the server, by id. */
  icons: Readonly<Record<string, ReactNode>>
  /** The icon for a category missing from `icons`. */
  fallbackIcon: ReactNode
}) {
  const grid = useRef<HTMLUListElement>(null)
  const load = useCallback(
    (cursor: string, loaded: number) =>
      fetchListPage<ServicePillar>(
        `/api/service-categories?${new URLSearchParams({
          cursor,
          offset: String(loaded),
        })}`,
      ),
    [],
  )
  const { items, cursor, loading, failed, firstNew, loadMore } = useCursorList(
    initial,
    load,
    idOf,
  )
  useArrival(grid, firstNew, items.length)
  const shown = Math.max(total, items.length)

  return (
    <>
      <ul
        ref={grid}
        className={`${styles.categories} m-slide`}
        aria-busy={loading || undefined}
      >
        {items.map((pillar, index) => {
          const arrival = itemProps(index, firstNew)
          return (
            <li
              key={pillar.id}
              id={pillar.id}
              {...arrival}
              className={cn(categoryCardClass(pillar), arrival.className)}
            >
              <ServiceCategoryCardBody
                pillar={pillar}
                index={index}
                total={shown}
                icon={icons[pillar.id] ?? fallbackIcon}
              />
            </li>
          )
        })}
        {loading && <SkeletonItems count={3} media />}
      </ul>
      <LoadMoreFooter
        status={
          cursor !== null || firstNew !== null ? (
            <>
              Showing <b>{items.length}</b> of <b>{shown}</b> capabilities
            </>
          ) : undefined
        }
        hasMore={cursor !== null}
        loading={loading}
        failed={failed}
        onLoadMore={() => void loadMore()}
        label="Load more capabilities"
        more={Math.min(shown - items.length, 12) || undefined}
      />
    </>
  )
}
