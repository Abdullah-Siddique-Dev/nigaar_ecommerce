import Image from "next/image"

import { getHoverImage } from "@lib/util/get-hover-image"
import { getProductPrice } from "@lib/util/get-product-price"
import { STORE_NAME } from "@lib/util/site"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import FavoriteButton from "@modules/favorites/components/favorite-button"
import HoverImage from "@modules/products/components/hover-image"

const IMAGE_SIZES = "(max-width: 1024px) 50vw, 25vw"

export default function BestOf({
  products,
}: {
  products: HttpTypes.StoreProduct[]
}) {
  if (!products.length) {
    return null
  }

  return (
    <section className="bg-nigaar-cream">
      <div className="content-container py-16 small:py-24">
        <div className="mb-10 flex items-end justify-between">
          <div className="flex flex-col gap-y-2">
            <span className="text-[11px] uppercase tracking-[0.28em] text-nigaar-taupe">
              Most loved
            </span>
            <h2 className="font-display text-4xl small:text-5xl font-medium uppercase tracking-[0.02em] text-nigaar-ink">
              Best of {STORE_NAME}
            </h2>
          </div>
          <LocalizedClientLink
            href="/store"
            className="text-[11px] uppercase tracking-[0.22em] text-nigaar-ink underline-offset-4 hover:underline"
          >
            View all &rarr;
          </LocalizedClientLink>
        </div>

        <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-12">
          {products.map((product) => {
            const { cheapestPrice } = getProductPrice({ product })
            const image = product.thumbnail || product.images?.[0]?.url
            const hoverImage = getHoverImage(product)
            const category = product.categories?.[0]?.name

            return (
              <li key={product.id} className="group relative">
                <LocalizedClientLink
                  href={`/products/${product.handle}`}
                  className="group block"
                  data-testid="product-wrapper"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-nigaar-sand">
                    {image && (
                      <Image
                        src={image}
                        alt={product.title ?? ""}
                        fill
                        sizes={IMAGE_SIZES}
                        className="object-cover"
                      />
                    )}
                    {image && hoverImage && (
                      <HoverImage src={hoverImage} sizes={IMAGE_SIZES} />
                    )}
                  </div>
                  <div className="mt-4 flex flex-col gap-y-1 text-nigaar-ink">
                    {category && (
                      <span className="text-xs small:text-sm uppercase tracking-[0.14em] text-nigaar-taupe">
                        {category}
                      </span>
                    )}
                    <span
                      className="text-sm small:text-base uppercase tracking-[0.06em]"
                      data-testid="product-title"
                    >
                      {product.title}
                    </span>
                    {cheapestPrice && (
                      <span
                        className="text-sm small:text-base whitespace-nowrap"
                        data-testid="price"
                      >
                        {cheapestPrice.price_type === "sale" && (
                          <span className="mr-1.5 line-through text-nigaar-ink/40">
                            {cheapestPrice.original_price}
                          </span>
                        )}
                        {cheapestPrice.calculated_price}
                      </span>
                    )}
                  </div>
                </LocalizedClientLink>
                <FavoriteButton
                  variant="card"
                  productId={product.id}
                  productTitle={product.title}
                />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
