import { HttpTypes } from "@medusajs/types"

/**
 * Returns a function that picks products by handle, one section at a time.
 * Missing handles are filled with products no section has used yet.
 */
export const createProductPicker = (products: HttpTypes.StoreProduct[]) => {
  const used = new Set<string>()

  return (handles: string[]) => {
    const chosen = handles.flatMap(
      (handle) => products.find((product) => product.handle === handle) ?? []
    )
    chosen.forEach((product) => used.add(product.id))

    const spare = products
      .filter((product) => product.thumbnail && !used.has(product.id))
      .slice(0, handles.length - chosen.length)
    spare.forEach((product) => used.add(product.id))

    return [...chosen, ...spare]
  }
}
