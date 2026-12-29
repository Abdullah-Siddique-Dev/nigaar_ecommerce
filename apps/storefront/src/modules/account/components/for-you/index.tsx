import { listInterests } from "@lib/data/customer"
import { listFavorites } from "@lib/data/favorites"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getInterestPhotos, sortByInterests } from "@lib/util/match-interests"
import Interests from "../interests"
import NextFavorites from "../next-favorites"

const MAX_SUGGESTIONS = 10
// The most products that are compared with the interests, newest first.
const MAX_PRODUCTS = 100

/** The customer's interests and the products picked by them. */
const ForYou = async ({ countryCode }: { countryCode: string }) => {
  const [region, interests, favorites, products] = await Promise.all([
    getRegion(countryCode),
    listInterests(),
    listFavorites(),
    listProducts({
      countryCode,
      queryParams: {
        limit: MAX_PRODUCTS,
        order: "-created_at",
        fields: "*variants.calculated_price,*categories",
      },
    })
      .then(({ response }) => response.products)
      .catch(() => []),
  ])
  const savedIds = favorites.state === "success" ? favorites.productIds : []
  const suggestions = sortByInterests(products, interests ?? [])
    .filter(({ id }) => !savedIds.includes(id))
    .slice(0, MAX_SUGGESTIONS)

  return (
    <>
      <Interests
        interests={interests}
        photos={getInterestPhotos(products, interests ?? [])}
      />
      {region && !!suggestions.length && (
        <NextFavorites products={suggestions} region={region} />
      )}
    </>
  )
}

export default ForYou
