import Image from "next/image"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_CATEGORIES = 5

export default function CategoryGrid({
  categories,
  products,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}) {
  const imageFor = (categoryId: string) =>
    products.find(
      (p) =>
        p.thumbnail && p.categories?.some((category) => category.id === categoryId)
    )?.thumbnail ?? null

  const items = categories
    .map((category) => ({ category, image: imageFor(category.id) }))
    .filter((item) => item.image)
    .slice(0, MAX_CATEGORIES)

  if (!items.length) {
    return null
  }

  return (
    <section className="bg-nigaar-sand">
      <div className="content-container py-16 small:py-24">
        <div className="mb-10 flex flex-col gap-y-2">
          <span className="text-[11px] uppercase tracking-[0.28em] text-nigaar-taupe">
            Shop by category
          </span>
          <h2 className="font-display text-4xl small:text-5xl font-medium uppercase tracking-[0.02em] text-nigaar-ink">
            The Edit
          </h2>
        </div>

        <ul className="grid grid-cols-2 small:grid-cols-5 gap-3 small:gap-4">
          {items.map(({ category, image }, index) => (
            <li
              key={category.id}
              className={index === 0 ? "col-span-2 small:col-span-1" : ""}
            >
              <LocalizedClientLink
                href={`/categories/${category.handle}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-nigaar-stone"
              >
                <Image
                  src={image!}
                  alt={category.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 small:p-4 text-white">
                  <span className="font-display text-[clamp(1rem,4.8vw,1.25rem)] small:text-xl medium:text-2xl uppercase tracking-[0.06em]">
                    {category.name}
                  </span>
                  <span className="hidden large:inline text-[10px] uppercase tracking-[0.22em] opacity-80 group-hover:opacity-100">
                    Shop &rarr;
                  </span>
                </div>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
