import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listFavorites } from "@lib/data/favorites"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import FavoritesList from "@modules/favorites/components/favorites-list"
import ProductPreview from "@modules/products/components/product-preview"

export const metadata: Metadata = {
  title: "Favorites",
  description: "The products you saved.",
}

export default async function Favorites(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const [region, favorites] = await Promise.all([
    getRegion(countryCode),
    listFavorites(),
  ])

  if (!region) {
    notFound()
  }

  if (favorites.state !== "success") {
    return (
      <div className="flex w-full flex-col gap-y-3">
        <h1 className="page-title">Favorites</h1>
        <p
          className="text-base leading-6 text-ui-fg-subtle"
          data-testid="favorites-unavailable"
        >
          We couldn&apos;t load your favorites. Please reload the page.
        </p>
      </div>
    )
  }

  const { productIds } = favorites
  const products = productIds.length
    ? await listProducts({
        countryCode,
        queryParams: { id: productIds, limit: productIds.length },
      }).then(({ response }) => response.products)
    : []

  const items = productIds.flatMap((productId) => {
    const product = products.find(({ id }) => id === productId)

    return product
      ? [
          {
            productId,
            card: (
              <ProductPreview product={product} region={region} isFavorite />
            ),
          },
        ]
      : []
  })

  return <FavoritesList items={items} />
}
