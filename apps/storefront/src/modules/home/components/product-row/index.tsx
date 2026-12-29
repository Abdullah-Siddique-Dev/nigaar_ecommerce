import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import ProductRowScroller from "./scroller"

type ProductRowProps = {
  title: string
  href: string
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}

/** One sideways row of products with previous and next buttons. */
export default function ProductRow({
  title,
  href,
  products,
  region,
}: ProductRowProps) {
  if (!products.length) {
    return null
  }

  return (
    <section className="bg-nigaar-cream">
      <div className="content-container py-16 small:py-24">
        <ProductRowScroller
          label={title}
          heading={
            <h2 className="font-display text-4xl small:text-5xl font-medium uppercase tracking-[0.02em] text-nigaar-ink">
              {title}
            </h2>
          }
          link={
            <LocalizedClientLink
              href={href}
              className="whitespace-nowrap text-sm uppercase tracking-[0.14em] text-nigaar-ink underline-offset-4 small:text-base hover:underline"
            >
              View all
            </LocalizedClientLink>
          }
        >
          {products.map((product) => (
            <li
              key={product.id}
              className="w-[68vw] max-w-[300px] shrink-0 snap-start small:w-[calc((100%-4.5rem)/4)] small:max-w-none"
            >
              <ProductPreview product={product} region={region} />
            </li>
          ))}
        </ProductRowScroller>
      </div>
    </section>
  )
}
