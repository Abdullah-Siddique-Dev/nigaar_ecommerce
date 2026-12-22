"use client"

import { Check, Spinner } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { useParams, usePathname, useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import ReactCountryFlag from "react-country-flag"

import { updateCartRegion } from "@lib/data/cart"
import { getCountryPath } from "@lib/util/country-path"
import { getCurrencySymbol } from "@lib/util/money"
import { clx } from "@modules/common/components/ui"

export type CountryOption = {
  country: string
  label: string
  currencyCode: string
}

export const getCountryOptions = (
  regions: HttpTypes.StoreRegion[] | null
): CountryOption[] =>
  (regions ?? [])
    .flatMap((region) =>
      (region.countries ?? []).map((country) => ({
        country: country.iso_2 ?? "",
        label: country.display_name ?? "",
        currencyCode: region.currency_code,
      }))
    )
    .filter((option) => option.country)
    .sort((a, b) => a.label.localeCompare(b.label))

export const CountryFlag = ({ country }: { country: string }) => (
  <ReactCountryFlag
    svg
    aria-hidden
    style={{ width: "20px", height: "15px" }}
    countryCode={country}
  />
)

export const CurrencyLabel = ({ currencyCode }: { currencyCode: string }) => (
  <span className="text-[11px] tracking-[0.12em] text-nigaar-taupe whitespace-nowrap">
    {currencyCode.toUpperCase()} {getCurrencySymbol(currencyCode)}
  </span>
)

type CountrySelectProps = {
  options: CountryOption[]
  onSelected: () => void
}

/**
 * Opens the same page in another country. The page changes without waiting for
 * the cart, which moves to the new region alongside and refreshes when done.
 */
const CountrySelect = ({ options, onSelected }: CountrySelectProps) => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const pathname = usePathname()
  const router = useRouter()
  const [selected, setSelected] = useState(countryCode)
  const [isPending, startTransition] = useTransition()

  const pathFor = (country: string) =>
    getCountryPath({
      pathname,
      search: window.location.search,
      currentCountry: countryCode,
      nextCountry: country,
    })

  const handleSelect = (country: string) => {
    if (country === countryCode) {
      onSelected()
      return
    }

    setSelected(country)
    startTransition(() => {
      router.push(pathFor(country))
    })
    updateCartRegion(country).then((updated) => {
      if (updated) {
        router.refresh()
      }
    })
  }

  return (
    <ul data-testid="country-options">
      {options.map(({ country, label, currencyCode }) => {
        const isSelected = country === selected

        return (
          <li key={country} className="border-b border-nigaar-stone/60">
            <button
              type="button"
              onClick={() => handleSelect(country)}
              onPointerEnter={() => router.prefetch(pathFor(country))}
              disabled={isPending}
              aria-current={isSelected ? "true" : undefined}
              className="flex h-12 w-full items-center gap-x-3 text-left text-[13px] tracking-[0.06em] text-nigaar-ink transition-colors hover:bg-nigaar-sand disabled:cursor-wait"
              data-testid={`country-option-${country}`}
            >
              <CountryFlag country={country} />
              <span className={clx("flex-1", { "font-medium": isSelected })}>
                {label}
              </span>
              <CurrencyLabel currencyCode={currencyCode} />
              <span className="flex w-5 justify-end">
                {isSelected &&
                  (isPending ? <Spinner className="animate-spin" /> : <Check />)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default CountrySelect
