"use client"

import { useCallback, useRef } from "react"
import {
  CategoryServiceCardBody,
  serviceCardClass,
} from "@/components/sections/CategoryServiceCard"
import {
  fetchListPage,
  itemProps,
  LoadMoreFooter,
  SkeletonItems,
  useArrival,
  useCursorList,
} from "@/components/ui/LoadMore"
import type { CatalogService, CursorPage } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "@/components/sections/ServiceCategoryPage.module.css"

const idOf = (service: CatalogService) => service.id

/**
 * A category's service cards, a page at a time. The first page comes with
 * the category from the server; "Load more" brings the next through
 * /api/service-categories/{slug}/services (the site key stays on the
 * server).
 */
export function CategoryServiceList({
  categoryId,
  initial,
  total,
}: {
  categoryId: string
  initial: CursorPage<CatalogService>
  /** How many services the category has. */
  total: number
}) {
  const grid = useRef<HTMLUListElement>(null)
  const load = useCallback(
    (cursor: string) =>
      fetchListPage<CatalogService>(
        `/api/service-categories/${encodeURIComponent(categoryId)}/services?${new URLSearchParams({ cursor })}`,
      ),
    [categoryId],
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
        className={cn(styles.services, "m-slide")}
        aria-busy={loading || undefined}
      >
        {items.map((service, index) => {
          const arrival = itemProps(index, firstNew)
          return (
            <li
              key={service.id}
              id={service.id}
              {...arrival}
              className={cn(
                serviceCardClass(service, index),
                arrival.className,
              )}
            >
              <CategoryServiceCardBody
                service={service}
                index={index}
                categoryId={categoryId}
              />
            </li>
          )
        })}
        {loading && <SkeletonItems count={3} />}
      </ul>
      <LoadMoreFooter
        status={
          cursor !== null || firstNew !== null ? (
            <>
              Showing <b>{items.length}</b> of <b>{shown}</b> services
            </>
          ) : undefined
        }
        hasMore={cursor !== null}
        loading={loading}
        failed={failed}
        onLoadMore={() => void loadMore()}
        label="Load more services"
        more={Math.min(shown - items.length, 12) || undefined}
      />
    </>
  )
}
