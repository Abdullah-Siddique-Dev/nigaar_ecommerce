import Image from "next/image"

import { getProductPrice } from "@lib/util/get-product-price"
import { STORE_NAME } from "@lib/util/site"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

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
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl small:text-4xl uppercase tracking-[0.04em] text-nigaar-ink">
            Best of {STORE_NAME}
          </h2>
          <LocalizedClientLink
            href="/store"
            className="text-[11px] uppercase tracking-[0.2em] text-nigaar-ink underline-offset-4 hover:underline"
          >
            View all
          </LocalizedClientLink>
        </div>

        <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 gap-y-10">
          {products.map((product) => {
            const { cheapestPrice } = getProductPrice({ product })
            const image = product.thumbnail || product.images?.[0]?.url

            return (
              <li key={product.id}>
                <LocalizedClientLink
                  href={`/products/${product.handle}`}
                  className="group block"
                  data-testid="product-wrapper"
                >
                  <div className="relative aspect-square overflow-hidden bg-nigaar-sand">
                    {image && (
                      <Image
                        src={image}
                        alt={product.title ?? ""}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-contain p-6 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-x-3 text-nigaar-ink">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em]"
                      data-testid="product-title"
                    >
                      {product.title}
                    </span>
                    {cheapestPrice && (
                      <span className="text-xs whitespace-nowrap" data-testid="price">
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
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
