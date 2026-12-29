import type { Interest } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"

const matches = (product: HttpTypes.StoreProduct, interest: Interest) =>
  interest.match_by === "category"
    ? !!product.categories?.some(
        ({ handle }) => handle === interest.match_value
      )
    : !!product.tags?.some(({ value }) => value === interest.match_value)

/**
 * Puts the products that match the most chosen interests first. Products that
 * match equally well keep their order.
 */
export const sortByInterests = (
  products: HttpTypes.StoreProduct[],
  interests: Interest[]
) => {
  const chosen = interests.filter(({ is_selected }) => is_selected)
  const scores = new Map(
    products.map((product) => [
      product.id,
      chosen.filter((interest) => matches(product, interest)).length,
    ])
  )

  return [...products].sort((a, b) => scores.get(b.id)! - scores.get(a.id)!)
}

/**
 * A photo for each interest, keyed by interest id: a product that matches it.
 * Interests with the fewest products pick first, so photos rarely repeat.
 */
export const getInterestPhotos = (
  products: HttpTypes.StoreProduct[],
  interests: Interest[]
): Record<string, string> => {
  const used = new Set<string>()

  return Object.fromEntries(
    interests
      .map(({ id, ...interest }) => ({
        id,
        photos: products.flatMap((product) =>
          product.thumbnail && matches(product, { id, ...interest })
            ? [product.thumbnail]
            : []
        ),
      }))
      .filter(({ photos }) => photos.length)
      .sort((a, b) => a.photos.length - b.photos.length)
      .map(({ id, photos }) => {
        const photo = photos.find((url) => !used.has(url)) ?? photos[0]
        used.add(photo)
        return [id, photo]
      })
  )
}
