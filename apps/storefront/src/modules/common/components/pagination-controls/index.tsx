"use client"

import { ChevronLeftMini, ChevronRightMini } from "@medusajs/icons"

import { clx } from "@modules/common/components/ui"

type PaginationControlsProps = {
  /** Current page, starting at 1. */
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  isPending?: boolean
  "data-testid"?: string
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nigaar-ink focus-visible:ring-offset-2 focus-visible:ring-offset-nigaar-cream"

const STEP_BUTTON =
  "flex h-12 items-center justify-center gap-2 px-5 text-[11px] font-medium uppercase tracking-[0.18em] text-nigaar-ink transition-colors enabled:hover:bg-nigaar-ink enabled:hover:text-white disabled:cursor-not-allowed disabled:text-nigaar-taupe disabled:opacity-50"

type PageItem = number | "gap-start" | "gap-end"

const range = (start: number, stop: number) =>
  Array.from({ length: stop - start + 1 }, (_, index) => start + index)

/** At most 7 items, always including the first and last page. */
const getPageItems = (page: number, totalPages: number): PageItem[] => {
  if (totalPages <= 7) {
    return range(1, totalPages)
  }

  if (page <= 4) {
    return [...range(1, 5), "gap-end", totalPages]
  }

  if (page >= totalPages - 3) {
    return [1, "gap-start", ...range(totalPages - 4, totalPages)]
  }

  return [1, "gap-start", ...range(page - 1, page + 1), "gap-end", totalPages]
}

const PaginationControls = ({
  page,
  totalPages,
  onPageChange,
  isPending = false,
  "data-testid": dataTestid,
}: PaginationControlsProps) => {
  if (totalPages <= 1) {
    return null
  }

  return (
    <nav
      aria-label="Pagination"
      aria-busy={isPending}
      className={clx(
        "mt-16 flex w-full flex-col items-center justify-between gap-6 border-t border-nigaar-stone pt-8 transition-opacity small:flex-row",
        { "opacity-50": isPending }
      )}
      data-testid={dataTestid}
    >
      <p
        className="label-caps order-last whitespace-nowrap small:order-none"
        aria-live="polite"
      >
        Page {page} of {totalPages}
      </p>

      <ol className="flex items-center justify-center gap-1">
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                onClick={() => item !== page && onPageChange(item)}
                className={clx(
                  "flex h-10 min-w-10 items-center justify-center border px-2 text-sm transition-colors",
                  FOCUS_RING,
                  item === page
                    ? "cursor-default border-nigaar-ink bg-nigaar-ink text-white"
                    : "border-transparent text-nigaar-ink hover:border-nigaar-ink"
                )}
              >
                {item}
              </button>
            </li>
          ) : (
            <li
              key={item}
              aria-hidden
              className="flex h-10 w-6 items-center justify-center text-sm text-nigaar-taupe"
            >
              &hellip;
            </li>
          )
        )}
      </ol>

      <div className="relative grid w-full grid-cols-2 border border-nigaar-ink small:w-auto">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.min(page - 1, totalPages))}
          className={clx(STEP_BUTTON, FOCUS_RING)}
          data-testid="pagination-previous"
        >
          <ChevronLeftMini aria-hidden />
          Previous
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/4 h-1/2 w-px bg-nigaar-ink"
        />
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={clx(STEP_BUTTON, FOCUS_RING)}
          data-testid="pagination-next"
        >
          Next
          <ChevronRightMini aria-hidden />
        </button>
      </div>
    </nav>
  )
}

export default PaginationControls
