import Image from "next/image"

import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { sizedPhoto } from "@modules/home/imagery"

export default function FeatureBanner({
  href,
  imageUrl,
  imageAlt,
  products,
}: {
  href: string
  imageUrl: string
  imageAlt: string
  products: HttpTypes.StoreProduct[]
}) {
  return (
    <section className="grid bg-nigaar-sand small:grid-cols-[1.35fr_1fr]">
      <div className="relative aspect-[5/4] overflow-hidden small:aspect-auto small:min-h-[720px]">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col justify-center px-6 py-14 text-nigaar-ink small:px-12 small:py-20 large:px-16">
        <h2 className="font-display text-[clamp(3rem,13vw,4rem)] font-medium uppercase leading-[1.06] small:text-[clamp(3.5rem,5.6vw,6rem)]">
          Quiet
          <br />
          textures
        </h2>
        <p className="mt-6 max-w-[26em] text-[17px] leading-relaxed">
          Cable, rib and fine merino. Three knits to start the season with.
        </p>

        <ul className="mt-8 border-t border-nigaar-ink/20">
          {products.map((product) => {
            const { cheapestPrice } = getProductPrice({ product })

            return (
              <li key={product.id} className="border-b border-nigaar-ink/20">
                <LocalizedClientLink
                  href={`/products/${product.handle}`}
                  className="group flex items-center gap-x-5 py-4"
                >
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden bg-nigaar-stone">
                    {product.thumbnail && (
                      <Image
                        src={sizedPhoto(product.thumbnail, 200)}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-0.5 text-[14px] xsmall:flex-row xsmall:justify-between">
                    <span className="uppercase tracking-[0.08em] decoration-1 underline-offset-4 group-hover:underline">
                      {product.title}
                    </span>
                    {cheapestPrice && (
                      <span className="whitespace-nowrap">
                        {cheapestPrice.calculated_price}
                      </span>
                    )}
                  </span>
                </LocalizedClientLink>
              </li>
            )
          })}
        </ul>

        <LocalizedClientLink
          href={href}
          className="btn-ink mt-10 w-full xsmall:w-auto xsmall:self-start"
        >
          Shop knitwear
        </LocalizedClientLink>
      </div>
    </section>
  )
}
