"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

import PaginationControls from "@modules/common/components/pagination-controls"

/** Pagination for server-rendered lists, driven by the `page` query param. */
export function Pagination({
  page,
  totalPages,
  "data-testid": dataTestid,
}: {
  page: number
  totalPages: number
  "data-testid"?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams)
    params.set("page", newPage.toString())
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  return (
    <PaginationControls
      page={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      isPending={isPending}
      data-testid={dataTestid}
    />
  )
}
