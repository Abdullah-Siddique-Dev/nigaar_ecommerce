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
            const category = product.categories?.[0]?.name

            return (
              <li key={product.id}>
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
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="mt-4 flex flex-col gap-y-1 text-nigaar-ink">
                    {category && (
                      <span className="text-[10px] uppercase tracking-[0.22em] text-nigaar-taupe">
                        {category}
                      </span>
                    )}
                    <div className="flex items-start justify-between gap-x-3">
                      <span
                        className="text-[13px] uppercase tracking-[0.12em]"
                        data-testid="product-title"
                      >
                        {product.title}
                      </span>
                      {cheapestPrice && (
                        <span
                          className="text-[13px] whitespace-nowrap"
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
