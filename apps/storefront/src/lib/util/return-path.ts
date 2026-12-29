const ORIGIN = "http://store"

/** Address and form field that carry the page to return to after signing in. */
export const RETURN_PATH_FIELD = "return_to"

/**
 * The page to return to, or `null` when it isn't a page of this store. Anyone
 * can write a link with this value, so it must never lead to another site.
 */
export const getSafeReturnPath = (value: unknown): string | null => {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return null
  }

  try {
    const { origin, pathname, search } = new URL(value, ORIGIN)

    // Browsers read a path that starts with two slashes as another site.
    return origin === ORIGIN && !pathname.startsWith("//")
      ? `${pathname}${search}`
      : null
  } catch {
    return null
  }
}
