/**
 * Editorial photos for the home page hero and banner and for the sign in page.
 * Unsplash photos (Unsplash License), hotlinked from images.unsplash.com. Swap
 * the URLs to change the imagery; product photos come from Medusa Admin.
 */
const unsplash = (base: string, width: number) =>
  `${base}?auto=format&fit=crop&w=${width}&q=80`

export const HOME_IMAGERY = {
  hero: {
    url: unsplash(
      "https://images.unsplash.com/photo-1619603364937-8d7af41ef206",
      900
    ),
    alt: "Model in a camel wool overcoat",
  },
  account: {
    url: unsplash(
      "https://images.unsplash.com/photo-1619603364937-8d7af41ef206",
      1400
    ),
    alt: "Model in a camel wool overcoat",
  },
  banner: {
    url: unsplash(
      "https://images.unsplash.com/photo-1643015862949-5c8d15a4242e",
      2000
    ),
    alt: "Cream cable knit and sage knitwear",
  },
}
