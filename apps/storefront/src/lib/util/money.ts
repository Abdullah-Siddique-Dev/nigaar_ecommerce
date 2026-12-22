import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

/**
 * The one place money is formatted. Uses the local symbol (Rs, €) and drops
 * the decimals of a whole amount. The locale is fixed so the server and every
 * browser print the same text.
 */
export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency_code,
        currencyDisplay: "narrowSymbol",
        trailingZeroDisplay: "stripIfInteger",
        minimumFractionDigits,
        maximumFractionDigits,
      } as Intl.NumberFormatOptions).format(amount)
    : amount.toString()
}

export const getCurrencySymbol = (currency_code: string, locale = "en-US") =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency_code,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((part) => part.type === "currency")?.value ?? ""
