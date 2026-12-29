import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listProducts } from "@lib/data/products"
import { listRegions } from "@lib/data/regions"
import { STORE_NAME } from "@lib/util/site"
import { ShoppingBag, User } from "@medusajs/icons"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import AccountLinks from "@modules/layout/components/account-links"
import CartButton from "@modules/layout/components/cart-button"
import FavoritesLink from "@modules/layout/components/favorites-link"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

const MAX_NAV_CATEGORIES = 4

/** The photo of the first product in the category, for the side menu. */
const getCategoryImage = (categoryId: string, regionId?: string) =>
  listProducts({
    regionId,
    queryParams: { category_id: [categoryId], limit: 1, fields: "id,thumbnail" },
  })
    .then(({ response }) => response.products[0]?.thumbnail ?? null)
    .catch(() => null)

export default async function Nav() {
  const [regions, locales, currentLocale, categories] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    listCategories({ fields: "id,name,handle,rank,parent_category_id" }).catch(
      () => []
    ),
  ])

  const topCategories = categories
    .filter((category) => !category.parent_category_id)
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .slice(0, MAX_NAV_CATEGORIES)

  const menuCategories = await Promise.all(
    topCategories.map(async ({ id, name, handle }) => ({
      id,
      name,
      handle,
      image: await getCategoryImage(id, regions?.[0]?.id),
    }))
  )

  return (
    <>
      <div className="bg-nigaar-taupe text-white">
        <div className="content-container flex h-9 items-center justify-between text-[12px] uppercase tracking-[0.16em] medium:h-10 medium:text-[13px]">
          <span className="hidden flex-1 basis-0 small:block">
            New season now live
          </span>
          <span className="mx-auto small:mx-0">Designed to endure</span>
          <div className="hidden flex-1 basis-0 small:flex items-center justify-end gap-x-3 whitespace-nowrap">
            <LocalizedClientLink href="/contact" className="hover:opacity-70">
              Track order
            </LocalizedClientLink>
            <span aria-hidden>|</span>
            <LocalizedClientLink href="/contact" className="hover:opacity-70">
              Help
            </LocalizedClientLink>
            <span aria-hidden>|</span>
            <AccountLinks />
          </div>
        </div>
      </div>

      {/* The bar above scrolls away, the header stays. */}
      <header className="group sticky top-0 z-50 h-16 small:h-20 border-b duration-200 bg-nigaar-cream border-nigaar-stone/60">
        <nav className="content-container text-[13px] small:text-[12px] medium:text-[14px] large:text-[15px] uppercase tracking-[0.12em] text-nigaar-ink flex items-center justify-between w-full h-full">
          <div className="flex-1 basis-0 h-full flex items-center gap-x-6 medium:gap-x-8 small:pr-6">
            <div className="h-full">
              <SideMenu
                storeName={STORE_NAME}
                regions={regions}
                categories={menuCategories}
                locales={locales}
                currentLocale={currentLocale}
              />
            </div>
            <ul className="hidden small:flex items-center gap-x-4 medium:gap-x-6">
              {topCategories.map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink
                    href={`/categories/${category.handle}`}
                    className="hover:opacity-60"
                  >
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="font-display text-xl small:text-3xl tracking-[0.08em] small:tracking-[0.12em] uppercase text-nigaar-ink"
              data-testid="nav-store-link"
            >
              {STORE_NAME}
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-2 min-[360px]:gap-x-4 small:gap-x-5 h-full flex-1 basis-0 justify-end small:pl-6">
            <Search />
            <FavoritesLink />
            <LocalizedClientLink
              className="hidden small:flex items-center hover:opacity-60"
              href="/account"
              aria-label="Account"
              data-testid="nav-account-link"
            >
              <User className="h-[22px] w-[22px]" />
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:opacity-60 flex items-center gap-2"
                  href="/cart"
                  aria-label="Cart (0)"
                  data-testid="nav-cart-link"
                >
                  <ShoppingBag className="h-[22px] w-[22px]" />
                  <span className="hidden small:inline">Cart (0)</span>
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </>
  )
}
