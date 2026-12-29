"use client"

import { useFavorites } from "@lib/context/favorites-context"
import { Button } from "@modules/common/components/ui"
import Heart from "@modules/common/icons/heart"

type FavoriteButtonProps = {
  productId: string
  productTitle?: string | null
  /** `card` lies over a product card's photo, next to the card's link. */
  variant: "card" | "wide"
  /** Shown until the customer's favorites are loaded. */
  isInitiallyFavorite?: boolean
}

const FavoriteButton = ({
  productId,
  productTitle,
  variant,
  isInitiallyFavorite = false,
}: FavoriteButtonProps) => {
  const { isFavorite: getIsFavorite, setFavorite } = useFavorites()
  const isFavorite = getIsFavorite(productId) ?? isInitiallyFavorite
  const toggle = () => setFavorite(productId, !isFavorite)

  if (variant === "wide") {
    return (
      <Button
        type="button"
        variant="secondary"
        onClick={toggle}
        className="h-12 w-full gap-x-2"
        data-testid="favorite-product-button"
      >
        <Heart size={20} isFilled={isFavorite} />
        {isFavorite ? "In your favorites" : "Add to favorites"}
      </Button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isFavorite}
      aria-label={`Favorite ${productTitle ?? "product"}`}
      className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-nigaar-ink"
      data-testid="favorite-button"
    >
      <span className="flex h-9 w-9 items-center justify-center bg-nigaar-cream/80 transition-colors hover:bg-nigaar-cream">
        <Heart size={20} isFilled={isFavorite} />
      </span>
    </button>
  )
}

export default FavoriteButton
