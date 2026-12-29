import { listFavorites } from "@lib/data/favorites"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductRowScroller from "@modules/home/components/product-row/scroller"
import ProductPreview from "@modules/products/components/product-preview"

const TITLE = "Find your next favorite"
const MAX_PRODUCTS = 10

/** The newest products that the customer hasn't saved yet. */
const NextFavorites = async ({ countryCode }: { countryCode: string }) => {
  const [region, favorites] = await Promise.all([
    getRegion(countryCode),
    listFavorites(),
  ])
  const savedIds = favorites.state === "success" ? favorites.productIds : []

  if (!region) {
    return null
  }

  // Enough to still have ten when every saved product is among the newest.
  const products = await listProducts({
    countryCode,
    queryParams: {
      limit: MAX_PRODUCTS + savedIds.length,
      order: "-created_at",
    },
  })
    .then(({ response }) =>
      response.products
        .filter(({ id }) => !savedIds.includes(id))
        .slice(0, MAX_PRODUCTS)
    )
    .catch(() => [])

  if (!products.length) {
    return null
  }

  return (
    <section data-testid="next-favorites">
      <ProductRowScroller
        label={TITLE}
        heading={<h2 className="section-title">{TITLE}</h2>}
        link={
          <LocalizedClientLink
            href="/store"
            className="whitespace-nowrap text-base underline-offset-4 hover:underline"
          >
            View all
          </LocalizedClientLink>
        }
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="w-[56vw] max-w-[260px] shrink-0 snap-start small:w-[calc((100%-3rem)/3)] small:max-w-none large:w-[calc((100%-4.5rem)/4)]"
          >
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ProductRowScroller>
    </section>
  )
}

export default NextFavorites
