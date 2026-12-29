import { Text } from "@modules/common/components/ui"
import { getHoverImage } from "@lib/util/get-hover-image"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import FavoriteButton from "@modules/favorites/components/favorite-button"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  isFavorite,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  /** Known to be one of the customer's favorites. */
  isFavorite?: boolean
  region: HttpTypes.StoreRegion
}) {
  // const pricedProduct = await listProducts({
  //   regionId: region.id,
  //   queryParams: { id: [product.id!] },
  // }).then(({ response }) => response.products[0])

  // if (!pricedProduct) {
  //   return null
  // }

  const { cheapestPrice } = getProductPrice({
    product,
  })

  return (
    // Also a `group`, so the second photo stays while the heart is hovered.
    <div className="group relative">
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="group"
      >
        <div data-testid="product-wrapper">
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            hoverImage={getHoverImage(product)}
            alt={product.title}
            size="full"
            isFeatured={isFeatured}
          />
          <div className="flex flex-col mt-4 gap-y-1">
            <Text
              className="text-sm small:text-base uppercase tracking-[0.06em] text-nigaar-ink"
              data-testid="product-title"
            >
              {product.title}
            </Text>
            <div className="flex flex-wrap items-center content-start gap-x-2">
              {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
            </div>
          </div>
        </div>
      </LocalizedClientLink>
      <FavoriteButton
        variant="card"
        productId={product.id}
        productTitle={product.title}
        isInitiallyFavorite={isFavorite}
      />
    </div>
  )
}
