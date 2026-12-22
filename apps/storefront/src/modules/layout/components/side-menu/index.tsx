"use client"

import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { Locale } from "@lib/data/locales"
import { ArrowRightMini, ChevronLeftMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useParams } from "next/navigation"
import { useMemo, useState } from "react"
import CountrySelect, {
  CountryFlag,
  CurrencyLabel,
  getCountryOptions,
} from "../country-select"
import LanguageSelect from "../language-select"

const SERVICE_LINKS = [
  { name: "Account", href: "/account" },
  { name: "Cart", href: "/cart" },
  { name: "Track order", href: "/contact" },
  { name: "Shipping", href: "/shipping" },
  { name: "Returns", href: "/returns" },
  { name: "Help", href: "/contact" },
]

type SideMenuProps = {
  storeName: string
  regions: HttpTypes.StoreRegion[] | null
  categories: { id: string; name: string; handle: string }[]
  locales: Locale[] | null
  currentLocale: string | null
}

const SideMenu = ({
  storeName,
  regions,
  categories,
  locales,
  currentLocale,
}: SideMenuProps) => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [isOpen, setIsOpen] = useState(false)
  const [isChoosingCountry, setIsChoosingCountry] = useState(false)
  const languageToggleState = useToggleState()

  const countryOptions = useMemo(() => getCountryOptions(regions), [regions])
  const currentCountry = countryOptions.find(
    (option) => option.country === countryCode
  )
  const shopLinks = [
    { name: "Home", href: "/" },
    { name: "Shop all", href: "/store" },
    ...categories.map(({ name, handle }) => ({
      name,
      href: `/categories/${handle}`,
    })),
  ]

  const open = () => {
    setIsChoosingCountry(false)
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="relative h-full flex items-center uppercase tracking-[0.18em] hover:opacity-60"
        data-testid="nav-menu-button"
      >
        Menu
      </button>

      <Dialog open={isOpen} onClose={close} className="relative z-[60]">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-nigaar-ink/40 transition-opacity duration-200 ease-out data-[closed]:opacity-0"
          data-testid="side-menu-backdrop"
        />

        <DialogPanel
          transition
          className="fixed inset-y-0 left-0 flex w-full max-w-[420px] flex-col bg-nigaar-cream text-nigaar-ink transition-transform duration-200 ease-out data-[closed]:-translate-x-full"
          data-testid="nav-menu-popup"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-nigaar-stone/60 px-6">
            {isChoosingCountry ? (
              <button
                type="button"
                onClick={() => setIsChoosingCountry(false)}
                className="-ml-1 flex h-11 items-center gap-x-1 text-[11px] uppercase tracking-[0.18em] hover:opacity-60"
                data-testid="country-back-button"
              >
                <ChevronLeftMini />
                Back
              </button>
            ) : (
              <span
                aria-hidden
                className="font-display text-2xl uppercase tracking-[0.12em]"
              >
                {storeName}
              </span>
            )}
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="-mr-3 flex h-11 w-11 items-center justify-center hover:opacity-60"
              data-testid="close-menu-button"
            >
              <XMark />
            </button>
          </div>

          {isChoosingCountry ? (
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <DialogTitle className="section-title">Ship to</DialogTitle>
              <p className="mb-4 mt-2 text-[13px] text-nigaar-taupe">
                Prices are shown in the currency of your country.
              </p>
              <CountrySelect options={countryOptions} onSelected={close} />
            </div>
          ) : (
            <>
              <nav className="flex-1 overflow-y-auto px-6 py-4">
                <DialogTitle className="sr-only">Menu</DialogTitle>
                <ul>
                  {shopLinks.map(({ name, href }) => (
                    <li key={href} className="border-b border-nigaar-stone/60">
                      <LocalizedClientLink
                        href={href}
                        onClick={close}
                        className="flex h-14 items-center justify-between font-display text-2xl uppercase tracking-[0.04em] transition-[padding] duration-150 hover:pl-2"
                        data-testid={`${name
                          .toLowerCase()
                          .replace(/\s+/g, "-")}-link`}
                      >
                        {name}
                        <ArrowRightMini className="text-nigaar-taupe" />
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
                <ul className="mt-6 grid grid-cols-2 gap-x-6">
                  {SERVICE_LINKS.map(({ name, href }) => (
                    <li key={name}>
                      <LocalizedClientLink
                        href={href}
                        onClick={close}
                        className="flex h-11 items-center text-[11px] uppercase tracking-[0.18em] hover:opacity-60"
                        data-testid={`${name
                          .toLowerCase()
                          .replace(/\s+/g, "-")}-link`}
                      >
                        {name}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="shrink-0 border-t border-nigaar-stone/60">
                {!!locales?.length && (
                  <div
                    className="px-6 py-3"
                    onMouseEnter={languageToggleState.open}
                    onMouseLeave={languageToggleState.close}
                  >
                    <LanguageSelect
                      toggleState={languageToggleState}
                      locales={locales}
                      currentLocale={currentLocale}
                    />
                  </div>
                )}
                {currentCountry && (
                  <button
                    type="button"
                    onClick={() => setIsChoosingCountry(true)}
                    className="flex h-16 w-full items-center gap-x-3 px-6 text-left transition-colors hover:bg-nigaar-sand"
                    data-testid="country-select-button"
                  >
                    <CountryFlag country={currentCountry.country} />
                    <span className="flex-1 text-[13px] tracking-[0.06em]">
                      Ship to {currentCountry.label}
                    </span>
                    <CurrencyLabel currencyCode={currentCountry.currencyCode} />
                    <ArrowRightMini className="text-nigaar-taupe" />
                  </button>
                )}
              </div>
            </>
          )}
        </DialogPanel>
      </Dialog>
    </>
  )
}

export default SideMenu
