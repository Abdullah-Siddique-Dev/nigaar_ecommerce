import Image from "next/image"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_CATEGORIES = 3

const firstThumbnail = (category: HttpTypes.StoreProductCategory) =>
  category.products?.find((product) => product.thumbnail)?.thumbnail ?? null

export default function CategoryStrip({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) {
  const items = categories
    .filter((category) => !category.parent_category_id)
    .filter((category) => (category.products?.length ?? 0) > 0)
    .slice(0, MAX_CATEGORIES)

  if (!items.length) {
    return null
  }

  return (
    <section className="bg-nigaar-ink text-white">
      <ul className="content-container grid grid-cols-1 small:grid-cols-3 divide-y small:divide-y-0 small:divide-x divide-white/10">
        {items.map((category) => {
          const image = firstThumbnail(category)

          return (
            <li key={category.id}>
              <LocalizedClientLink
                href={`/categories/${category.handle}`}
                className="group flex items-center gap-x-5 py-6 small:px-6 first:small:pl-0"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-nigaar-sand">
                  {image && (
                    <Image
                      src={image}
                      alt={category.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-y-1">
                  <span className="font-display text-xl uppercase tracking-[0.08em]">
                    {category.name}
                  </span>
                  <span className="text-xs text-white/60 line-clamp-1">
                    {category.description || "Explore the edit"}
                  </span>
                  <span className="mt-1 text-[10px] uppercase tracking-[0.2em] group-hover:underline">
                    Shop {category.name} &rarr;
                  </span>
                </div>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
