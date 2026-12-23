import Image from "next/image"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { CATEGORY_COVERS, sizedPhoto } from "@modules/home/imagery"

const MAX_CATEGORIES = 5

export default function CategoryGrid({
  categories,
  products,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}) {
  const photoFor = (category: HttpTypes.StoreProductCategory) => {
    const inCategory = products.filter(
      (product) =>
        product.thumbnail &&
        product.categories?.some(({ id }) => id === category.id)
    )
    const cover = inCategory.find(
      (product) => product.handle === CATEGORY_COVERS[category.handle]
    )
    return (cover ?? inCategory[0])?.thumbnail ?? null
  }

  const items = categories
    .map((category) => ({ category, photo: photoFor(category) }))
    .filter((item) => item.photo)
    .slice(0, MAX_CATEGORIES)

  if (!items.length) {
    return null
  }

  return (
    <section className="bg-nigaar-cream">
      <div className="content-container py-16 small:py-28">
        <h2 className="home-title mb-8 small:mb-12">Shop by category</h2>

        <ul className="grid grid-cols-2 gap-4 small:grid-cols-4 small:gap-6">
          {items.map(({ category, photo }, index) => {
            const isLead = index === 0

            return (
              <li
                key={category.id}
                className={clx({ "col-span-2 small:row-span-2": isLead })}
              >
                <LocalizedClientLink
                  href={`/categories/${category.handle}`}
                  className={clx(
                    "group relative block h-full overflow-hidden bg-nigaar-stone",
                    isLead ? "aspect-[4/5] small:aspect-auto" : "aspect-[3/4]"
                  )}
                >
                  <Image
                    src={sizedPhoto(photo!, isLead ? 1200 : 700)}
                    alt=""
                    fill
                    sizes={
                      isLead
                        ? "(max-width: 1024px) 100vw, 50vw"
                        : "(max-width: 1024px) 50vw, 25vw"
                    }
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-y-1 p-4 text-white small:p-6">
                    <span
                      className={clx(
                        "font-display uppercase leading-none tracking-[0.04em]",
                        isLead
                          ? "text-[clamp(1.75rem,10vw,2.5rem)] small:text-[clamp(2.75rem,4.4vw,3.75rem)]"
                          : "text-[clamp(1rem,4.8vw,1.5rem)] small:text-[clamp(1.25rem,2vw,1.875rem)]"
                      )}
                    >
                      {category.name}
                    </span>
                    {isLead && category.description && (
                      <span className="mt-2 text-[17px]">
                        {category.description}
                      </span>
                    )}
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
