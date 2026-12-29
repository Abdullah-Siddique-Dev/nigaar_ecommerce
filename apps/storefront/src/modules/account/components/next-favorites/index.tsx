import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductRowScroller from "@modules/home/components/product-row/scroller"
import ProductPreview from "@modules/products/components/product-preview"

const TITLE = "Find your next favorite"

type NextFavoritesProps = {
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}

const NextFavorites = ({ products, region }: NextFavoritesProps) => (
  <section data-testid="next-favorites">
    <ProductRowScroller
      // Starts at the first product again when the products change. Browsers
      // would keep the product in view that was first before.
      key={products.map(({ id }) => id).join()}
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

export default NextFavorites
