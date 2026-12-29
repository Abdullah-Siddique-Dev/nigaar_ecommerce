"use client"

import { useFavorites } from "@lib/context/favorites-context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Heart from "@modules/common/icons/heart"
import IconCount from "@modules/layout/components/icon-count"

/** The header's heart. Guests get the sign-in form on the same address. */
const FavoritesLink = () => {
  const { favoriteIds } = useFavorites()
  const count = favoriteIds?.length ?? 0

  return (
    <LocalizedClientLink
      href="/account/favorites"
      aria-label={count ? `Favorites, ${count}` : "Favorites"}
      className="flex h-full items-center gap-x-1.5 hover:opacity-60"
      data-testid="nav-favorites-link"
    >
      <span className="relative">
        {/* As heavy as the icons beside it. */}
        <Heart size={23} strokeWidth="2.25" />
        <IconCount count={count} />
      </span>
      {!!count && (
        <span className="hidden small:inline" data-testid="nav-favorites-count">
          {count}
        </span>
      )}
    </LocalizedClientLink>
  )
}

export default FavoritesLink
