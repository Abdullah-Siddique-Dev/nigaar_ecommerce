import Image from "next/image"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_CATEGORIES = 3

export default function CategoryStrip({
  categories,
  products,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}) {
  const imageFor = (categoryId: string) => {
    const product = products.find(
      (p) =>
        p.thumbnail && p.categories?.some((category) => category.id === categoryId)
    )
    return product?.thumbnail ?? null
  }

  const items = categories
    .filter((category) => !category.parent_category_id)
    .map((category) => ({ category, image: imageFor(category.id) }))
    .filter((item) => item.image)
    .slice(0, MAX_CATEGORIES)

  if (!items.length) {
    return null
  }

  return (
    <section className="bg-nigaar-ink text-white">
      <ul className="content-container grid grid-cols-1 small:grid-cols-3 divide-y small:divide-y-0 small:divide-x divide-white/10">
        {items.map(({ category, image }) => (
          <li key={category.id}>
            <LocalizedClientLink
              href={`/categories/${category.handle}`}
              className="group flex items-center gap-x-5 py-7 small:px-8 small:first:pl-0"
            >
              <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-nigaar-taupe">
                <Image
                  src={image!}
                  alt={category.name}
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="flex flex-col gap-y-1.5">
                <span className="font-display text-2xl uppercase tracking-[0.06em]">
                  {category.name}
                </span>
                <span className="text-xs text-white/60 line-clamp-1">
                  {category.description || "Explore the edit"}
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-[0.22em] group-hover:underline underline-offset-4">
                  Shop {category.name} &rarr;
                </span>
              </div>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
