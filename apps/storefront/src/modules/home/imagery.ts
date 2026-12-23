/**
 * Editorial photos and product picks for the home page. The hero and banner
 * photos are Unsplash photos (Unsplash License), hotlinked from
 * images.unsplash.com. Swap the URLs to change them; product photos come from
 * Medusa Admin.
 */
const UNSPLASH = "https://images.unsplash.com/"

const unsplash = (base: string, width: number, quality = 80) =>
  `${base}?auto=format&fit=crop&w=${width}&q=${quality}`

/**
 * Asks Unsplash for a photo at the size it is shown. Photos hosted anywhere
 * else are returned as they are.
 */
export const sizedPhoto = (url: string, width: number) =>
  url.startsWith(UNSPLASH) ? url.replace(/([?&])w=\d+/, `$1w=${width}`) : url

export const HOME_IMAGERY = {
  hero: {
    url: unsplash(`${UNSPLASH}photo-1619603364937-8d7af41ef206`, 1200),
    alt: "Model in a camel wool overcoat",
  },
  banner: {
    url: unsplash(`${UNSPLASH}photo-1643015862949-5c8d15a4242e`, 1300, 60),
    alt: "Cream cable knit and sage knitwear",
  },
}

/**
 * Product handles shown in each home page section, in order. A handle that no
 * longer exists is replaced by another product.
 */
export const HOME_PRODUCTS = {
  hero: ["roll-neck-sweater", "quilted-liner-jacket"],
  newSeason: [
    "wool-overcoat",
    "denim-trucker-jacket",
    "linen-camp-shirt",
    "relaxed-chinos",
    "heavyweight-tee",
  ],
  banner: ["cable-knit-sweater", "ribbed-cardigan", "merino-crewneck"],
}

/** Product whose photo represents each category, by category handle. */
export const CATEGORY_COVERS: Record<string, string> = {
  outerwear: "utility-field-jacket",
  knitwear: "merino-crewneck",
  shirts: "poplin-dress-shirt",
  trousers: "pleated-wool-trousers",
  essentials: "loopback-hoodie",
}
