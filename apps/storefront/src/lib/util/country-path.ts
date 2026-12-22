/**
 * The address of the current page in another country. The default country is
 * also served at "/" without a prefix, so a missing prefix is kept, not split
 * on. Filters tied to a currency and the page number don't carry over.
 */
export const getCountryPath = ({
  pathname,
  search,
  currentCountry,
  nextCountry,
}: {
  pathname: string
  search: string
  currentCountry: string
  nextCountry: string
}) => {
  const prefix = `/${currentCountry}`
  const hasPrefix = pathname === prefix || pathname.startsWith(`${prefix}/`)
  const path = hasPrefix ? pathname.slice(prefix.length) : pathname

  const params = new URLSearchParams(search)
  Array.from(params.keys()).forEach((key) => {
    if (/(^|\[)(page|min_price_\w+|on_sale_\w+)(\]|$)/.test(key)) {
      params.delete(key)
    }
  })
  const query = params.toString()

  return `/${nextCountry}${path === "/" ? "" : path}${query ? `?${query}` : ""}`
}
