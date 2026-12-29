"use client"

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react"
import { User } from "@medusajs/icons"

import { useCustomer } from "@lib/context/customer-context"
import useSignOut from "@lib/hooks/use-sign-out"
import { ACCOUNT_LINKS } from "@modules/account/links"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ITEM_CLASSES =
  "flex h-12 w-full items-center px-5 text-start data-[focus]:bg-nigaar-sand focus:outline-none"

/** The header's account icon: a link for guests, a menu for customers. */
const AccountMenu = () => {
  const { customer } = useCustomer()
  const signOut = useSignOut()

  if (!customer) {
    return (
      <LocalizedClientLink
        className="hidden small:flex items-center hover:opacity-60"
        href="/account"
        aria-label="Account"
        data-testid="nav-account-link"
      >
        <User className="h-[22px] w-[22px]" />
      </LocalizedClientLink>
    )
  }

  return (
    <Menu>
      <MenuButton
        aria-label="Account"
        className="hidden h-full items-center hover:opacity-60 small:flex"
        data-testid="nav-account-button"
      >
        <User className="h-[22px] w-[22px]" />
      </MenuButton>
      {/* `anchor` also moves the menu out of the header, to the page body. */}
      <MenuItems
        anchor="bottom end"
        modal={false}
        className="z-[60] w-60 border border-nigaar-stone bg-nigaar-cream py-2 font-menu text-base text-nigaar-ink focus:outline-none"
        data-testid="nav-account-menu"
      >
        {ACCOUNT_LINKS.map(({ name, href }) => (
          <MenuItem key={href}>
            <LocalizedClientLink href={href} className={ITEM_CLASSES}>
              {name}
            </LocalizedClientLink>
          </MenuItem>
        ))}
        <MenuItem>
          <button
            type="button"
            onClick={signOut}
            className={`${ITEM_CLASSES} mt-2 border-t border-nigaar-stone`}
            data-testid="nav-sign-out-button"
          >
            Sign out
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  )
}

export default AccountMenu
