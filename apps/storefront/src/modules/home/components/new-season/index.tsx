import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductTile from "@modules/home/components/product-tile"

export default function NewSeason({
  products,
  total,
}: {
  products: HttpTypes.StoreProduct[]
  total: number
}) {
  const [lead, ...others] = products

  if (!lead) {
    return null
  }

  return (
    <section className="bg-nigaar-cream">
      <div className="content-container py-16 small:py-28">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 small:mb-12">
          <h2 className="home-title">The new season</h2>
          <LocalizedClientLink href="/store" className="link-ink text-[15px]">
            See all {total} pieces
          </LocalizedClientLink>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 small:grid-cols-4 small:gap-x-6 small:gap-y-12">
          <li className="col-span-2 small:row-span-2">
            <ProductTile
              product={lead}
              photoWidth={1200}
              sizes="(max-width: 1024px) 100vw, 50vw"
              photoClassName="aspect-[4/5] small:aspect-auto small:flex-1"
            />
          </li>
          {others.map((product) => (
            <li key={product.id}>
              <ProductTile
                product={product}
                photoWidth={700}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
