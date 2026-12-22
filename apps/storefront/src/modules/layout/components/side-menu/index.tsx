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
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useParams, usePathname } from "next/navigation"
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
  categories: {
    id: string
    name: string
    handle: string
    image: string | null
  }[]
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
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isChoosingCountry, setIsChoosingCountry] = useState(false)
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const languageToggleState = useToggleState()

  const countryOptions = useMemo(() => getCountryOptions(regions), [regions])
  const currentCountry = countryOptions.find(
    (option) => option.country === countryCode
  )
  const shopLinks = [
    { name: "Home", href: "/", image: null },
    { name: "Shop all", href: "/store", image: null },
    ...categories.map(({ name, handle, image }) => ({
      name,
      href: `/categories/${handle}`,
      image,
    })),
  ]
  const images = categories.flatMap(({ image }) => image ?? [])
  const currentHref = pathname.replace(`/${countryCode}`, "") || "/"
  const currentImage = shopLinks.find(
    ({ href }) => href === currentHref
  )?.image

  const open = () => {
    setIsChoosingCountry(false)
    setActiveImage(currentImage ?? images[0] ?? null)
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
          className={clx(
            "fixed inset-y-0 left-0 flex w-full bg-nigaar-espresso font-menu text-nigaar-cream transition-transform duration-300 ease-out data-[closed]:-translate-x-full xsmall:max-w-[420px]",
            { "small:max-w-[840px]": images.length }
          )}
          data-testid="nav-menu-popup"
        >
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-20 shrink-0 items-center justify-between px-6 small:px-10">
              {isChoosingCountry ? (
                <button
                  type="button"
                  onClick={() => setIsChoosingCountry(false)}
                  className="-ml-1 flex h-11 items-center gap-x-1 text-[15px] hover:opacity-60"
                  data-testid="country-back-button"
                >
                  <ChevronLeftMini />
                  Back
                </button>
              ) : (
                <span aria-hidden className="text-[15px] text-nigaar-stone">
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
              <div className="flex-1 overflow-y-auto px-6 pb-6 small:px-10">
                <DialogTitle className="text-[28px] font-light leading-tight">
                  Ship to
                </DialogTitle>
                <p className="mb-4 mt-2 text-[15px] text-nigaar-stone">
                  Prices are shown in the currency of your country.
                </p>
                <CountrySelect options={countryOptions} onSelected={close} />
              </div>
            ) : (
              <>
                <nav className="flex flex-1 flex-col overflow-y-auto px-6 pb-6 small:px-10">
                  <DialogTitle className="sr-only">Menu</DialogTitle>
                  <ul className="group/links">
                    {shopLinks.map(({ name, href, image }) => {
                      const isCurrent = href === currentHref
                      const showImage = () => image && setActiveImage(image)

                      return (
                        <li key={href}>
                          <LocalizedClientLink
                            href={href}
                            onClick={close}
                            onMouseEnter={showImage}
                            onFocus={showImage}
                            aria-current={isCurrent ? "page" : undefined}
                            className="flex h-[52px] items-center text-[30px] font-light leading-none transition-opacity duration-200 hover:!opacity-100 group-hover/links:opacity-50"
                            data-testid={`${name
                              .toLowerCase()
                              .replace(/\s+/g, "-")}-link`}
                          >
                            <span
                              className={clx("border-b pb-1", {
                                "border-nigaar-cream": isCurrent,
                                "border-transparent": !isCurrent,
                              })}
                            >
                              {name}
                            </span>
                          </LocalizedClientLink>
                        </li>
                      )
                    })}
                  </ul>
                  <ul className="mt-auto grid grid-cols-2 gap-x-6 pt-8">
                    {SERVICE_LINKS.map(({ name, href }) => (
                      <li key={name}>
                        <LocalizedClientLink
                          href={href}
                          onClick={close}
                          className="flex h-11 items-center text-[15px] text-nigaar-stone transition-colors hover:text-nigaar-cream"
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

                <div className="shrink-0 border-t border-nigaar-cream/15">
                  {!!locales?.length && (
                    <div
                      className="px-6 py-3 small:px-10"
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
                      className="flex h-16 w-full items-center gap-x-3 px-6 text-left transition-colors hover:bg-nigaar-cream/10 small:px-10"
                      data-testid="country-select-button"
                    >
                      <CountryFlag country={currentCountry.country} />
                      <span className="flex-1 text-[15px]">
                        Ship to {currentCountry.label}
                      </span>
                      <CurrencyLabel
                        currencyCode={currentCountry.currencyCode}
                      />
                      <ArrowRightMini className="text-nigaar-stone" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {!!images.length && (
            <div
              aria-hidden
              className="relative hidden w-1/2 shrink-0 overflow-hidden small:block"
            >
              {images.map((image) => (
                <Image
                  key={image}
                  src={image}
                  alt=""
                  fill
                  sizes="420px"
                  className={clx(
                    "object-cover transition-opacity duration-500",
                    image === activeImage ? "opacity-100" : "opacity-0"
                  )}
                />
              ))}
            </div>
          )}
        </DialogPanel>
      </Dialog>
    </>
  )
}

export default SideMenu
