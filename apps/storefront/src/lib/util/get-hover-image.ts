import { HttpTypes } from "@medusajs/types"

/** The photo a product card shows on hover: the next one after its thumbnail. */
export const getHoverImage = ({
  thumbnail,
  images,
}: Pick<HttpTypes.StoreProduct, "thumbnail" | "images">) => {
  const urls = [...(images ?? [])]
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .map((image) => image.url)
  const shown = thumbnail || urls[0]

  return urls.find((url) => url && url !== shown)
}
