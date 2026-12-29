"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import useSignOut from "@lib/hooks/use-sign-out"
import { ACCOUNT_LINKS } from "@modules/account/links"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"

const ITEM_CLASSES =
  "flex h-14 items-center whitespace-nowrap border-b-2 text-base transition-colors small:h-11 small:border-b-0 small:border-s-2 small:ps-4"

/** Beside the account pages on desktop, a row that scrolls sideways on phones. */
const AccountNav = () => {
  // Without the country code.
  const path = usePathname().replace(/^\/[^/]+/, "")
  const signOut = useSignOut()
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const active = list.current?.querySelector("[aria-current]")

    if (!list.current || !active) {
      return
    }

    // Moves only the row. scrollIntoView could also move the page.
    const row = list.current.getBoundingClientRect()
    const tab = active.getBoundingClientRect()
    list.current.scrollBy({
      left: tab.left + tab.width / 2 - (row.left + row.width / 2),
    })
  }, [path])

  return (
    <nav aria-label="Account" data-testid="account-nav">
      <ul
        ref={list}
        className="no-scrollbar -mx-6 flex gap-x-7 overflow-x-auto border-b border-nigaar-stone px-6 small:sticky small:top-28 small:mx-0 small:flex-col small:border-0 small:px-0 small:pt-14"
      >
        {ACCOUNT_LINKS.map(({ name, href }) => {
          const isActive =
            path === href ||
            (href !== "/account" && path.startsWith(`${href}/`))

          return (
            <li key={href}>
              <LocalizedClientLink
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={clx(
                  ITEM_CLASSES,
                  isActive
                    ? "border-nigaar-ink font-medium text-nigaar-ink"
                    : "border-transparent text-ui-fg-subtle hover:text-nigaar-ink"
                )}
              >
                {name}
              </LocalizedClientLink>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            onClick={signOut}
            className={clx(
              ITEM_CLASSES,
              "border-transparent text-ui-fg-subtle hover:text-nigaar-ink"
            )}
            data-testid="logout-button"
          >
            Sign out
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default AccountNav
