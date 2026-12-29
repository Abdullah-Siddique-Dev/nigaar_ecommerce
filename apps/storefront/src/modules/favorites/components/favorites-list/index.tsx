"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

import { useFavorites } from "@lib/context/favorites-context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Heart from "@modules/common/icons/heart"

type FavoritesListProps = {
  items: { productId: string; card: React.ReactNode }[]
}

/** The saved products. A removed one disappears before the server answers. */
const FavoritesList = ({ items }: FavoritesListProps) => {
  const { favoriteIds, isFavorite, reloadFavorites } = useFavorites()
  const router = useRouter()
  const heading = useRef<HTMLHeadingElement>(null)
  const hasRefreshed = useRef(false)

  // The browser's back button brings an old copy of this page, and products
  // may have been saved on another device.
  useEffect(() => {
    reloadFavorites()
  }, [reloadFavorites])

  const isMissingProduct = favoriteIds?.some(
    (id) => !items.some(({ productId }) => productId === id)
  )

  useEffect(() => {
    if (isMissingProduct && !hasRefreshed.current) {
      hasRefreshed.current = true
      router.refresh()
    }
  }, [isMissingProduct, router])

  // In the order of the list, which a copy from the back button may not have.
  const visible = favoriteIds
    ? favoriteIds.flatMap(
        (id) => items.find(({ productId }) => productId === id) ?? []
      )
    : items.filter(({ productId }) => isFavorite(productId) !== false)

  // The heart that had the focus is gone together with its product.
  useEffect(() => {
    if (
      visible.length < items.length &&
      document.activeElement === document.body
    ) {
      heading.current?.focus({ preventScroll: true })
    }
  }, [visible.length, items.length])

  return (
    <div className="w-full" data-testid="favorites-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 ref={heading} tabIndex={-1} className="page-title outline-none">
          Favorites
        </h1>
        {!!visible.length && (
          <p
            className="text-base leading-6 text-ui-fg-subtle"
            aria-live="polite"
            data-testid="favorites-count"
          >
            {visible.length === 1 ? "1 product" : `${visible.length} products`}
          </p>
        )}
      </div>
      {visible.length ? (
        <ul
          className="grid grid-cols-2 gap-x-4 gap-y-10 small:gap-x-6 medium:grid-cols-3"
          data-testid="favorites-list"
        >
          {visible.map(({ productId, card }) => (
            <li key={productId}>{card}</li>
          ))}
        </ul>
      ) : isMissingProduct ? null : (
        <div
          className="flex flex-col items-center gap-y-4 bg-nigaar-sand px-6 py-16 text-center"
          data-testid="favorites-empty"
        >
          <Heart size={32} />
          <h2 className="section-title">No favorites yet</h2>
          <p className="text-base leading-6 text-ui-fg-subtle">
            Select the heart on any product to keep it here.
          </p>
          <LocalizedClientLink
            href="/store"
            className="mt-2 inline-flex h-12 items-center justify-center bg-nigaar-ink px-8 text-[13px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-black"
            data-testid="favorites-shop-link"
          >
            Shop all
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}

export default FavoritesList
