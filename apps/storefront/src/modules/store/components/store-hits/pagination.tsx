"use client"

import { usePagination } from "react-instantsearch"

import PaginationControls from "@modules/common/components/pagination-controls"

const SearchPagination = () => {
  // InstantSearch pages start at 0, the controls start at 1.
  const { currentRefinement, nbPages, refine } = usePagination()

  const handlePageChange = (page: number) => {
    refine(page - 1)
    window.scrollTo({ top: 0 })
  }

  return (
    <PaginationControls
      page={currentRefinement + 1}
      totalPages={nbPages}
      onPageChange={handlePageChange}
      data-testid="product-pagination"
    />
  )
}

export default SearchPagination
