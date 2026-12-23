import Image from "next/image"

import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { sizedPhoto } from "@modules/home/imagery"

export default function ProductTile({
  product,
  photoWidth,
  sizes,
  photoClassName = "aspect-[3/4]",
}: {
  product: HttpTypes.StoreProduct
  photoWidth: number
  sizes: string
  photoClassName?: string
}) {
  const { cheapestPrice } = getProductPrice({ product })
  const photo = product.thumbnail || product.images?.[0]?.url

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group flex h-full flex-col text-nigaar-ink"
      data-testid="product-wrapper"
    >
      <div
        className={clx(
          "relative w-full overflow-hidden bg-nigaar-sand",
          photoClassName
        )}
      >
        {photo && (
          <Image
            src={sizedPhoto(photo, photoWidth)}
            alt={product.title ?? ""}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="mt-3 flex flex-col gap-x-4 gap-y-0.5 text-[14px] xsmall:flex-row xsmall:justify-between">
        <span
          className="uppercase tracking-[0.08em] decoration-1 underline-offset-4 group-hover:underline"
          data-testid="product-title"
        >
          {product.title}
        </span>
        {cheapestPrice && (
          <span className="whitespace-nowrap" data-testid="price">
            {cheapestPrice.price_type === "sale" && (
              <span className="mr-2 text-nigaar-taupe line-through">
                {cheapestPrice.original_price}
              </span>
            )}
            {cheapestPrice.calculated_price}
          </span>
        )}
      </div>
    </LocalizedClientLink>
  )
}
