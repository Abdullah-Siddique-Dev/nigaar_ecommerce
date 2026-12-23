import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_LINKS = 6

type FooterLink = {
  name: string
  href: string
  children?: FooterLink[]
}

const SERVICE_LINKS: FooterLink[] = [
  { name: "Shipping information", href: "/shipping" },
  { name: "Return policy", href: "/returns" },
  { name: "Terms of service", href: "/terms" },
  { name: "Privacy policy", href: "/privacy" },
  { name: "Contact", href: "/contact" },
]

const ACCOUNT_LINKS: FooterLink[] = [
  { name: "Account", href: "/account" },
  { name: "Cart", href: "/cart" },
  { name: "Track order", href: "/contact" },
  { name: "Search", href: "/search" },
]

const FooterLinks = ({ links }: { links: FooterLink[] }) => (
  <ul className="flex flex-col gap-y-3.5">
    {links.map(({ name, href, children }) => (
      <li key={name}>
        <LocalizedClientLink
          className="transition-colors hover:text-white"
          href={href}
        >
          {name}
        </LocalizedClientLink>
        {!!children?.length && (
          <div className="ml-4 mt-3.5">
            <FooterLinks links={children} />
          </div>
        )}
      </li>
    ))}
  </ul>
)

export default async function Footer() {
  const [{ collections }, categories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields:
        "id,name,handle,rank,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }),
  ])

  const categoryLinks = categories
    .filter((category) => !category.parent_category_id)
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .slice(0, MAX_LINKS)
    .map(({ name, handle, category_children }) => ({
      name,
      href: `/categories/${handle}`,
      children: category_children?.map((child) => ({
        name: child.name,
        href: `/categories/${child.handle}`,
      })),
    }))

  const collectionLinks = collections
    .slice(0, MAX_LINKS)
    .map(({ title, handle }) => ({
      name: title,
      href: `/collections/${handle}`,
    }))

  const columns = [
    { title: "Categories", links: categoryLinks },
    { title: "Collections", links: collectionLinks },
    { title: "Customer service", links: SERVICE_LINKS },
    { title: "Your account", links: ACCOUNT_LINKS },
  ].filter(({ links }) => links.length > 0)

  return (
    <footer className="w-full overflow-hidden bg-nigaar-espresso font-menu text-nigaar-stone">
      <div className="content-container pt-16 small:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 small:grid-cols-4 small:gap-x-10">
          {columns.map(({ title, links }) => (
            <div key={title} className="text-[17px] leading-6 small:text-lg">
              <h2 className="mb-6 text-xl font-medium text-white small:text-[22px]">
                {title}
              </h2>
              <FooterLinks links={links} />
            </div>
          ))}
        </div>

        <p className="mt-16 text-base small:mt-24">
          © {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
        </p>
      </div>

      {/* The store name across the full width, cut off by the bottom of the page */}
      <div
        aria-hidden
        className="mt-10 h-[18vw] select-none overflow-hidden small:mt-14"
      >
        <span className="block bg-gradient-to-b from-nigaar-cream to-nigaar-cream/15 to-75% bg-clip-text text-center font-display text-[23.5vw] font-medium uppercase leading-none tracking-[-0.03em] text-transparent">
          {STORE_NAME}
        </span>
      </div>
    </footer>
  )
}
