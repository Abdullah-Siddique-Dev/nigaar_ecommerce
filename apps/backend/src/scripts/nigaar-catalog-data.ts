/**
 * Placeholder catalog for seed-nigaar-catalog.ts. Prices are in major units
 * (USD). Images are Unsplash photos (Unsplash License), hotlinked from
 * images.unsplash.com. Replace products and images in Medusa Admin.
 */

const unsplash = (base: string) => `${base}?auto=format&fit=crop&w=1200&q=80`

const IMAGES = {
  "outerwear-wool-overcoat":
    "https://images.unsplash.com/photo-1787045098569-2e17ae871df4",
  "outerwear-field-jacket":
    "https://images.unsplash.com/photo-1633931764577-dd4bd5b9304e",
  "outerwear-quilted-jacket":
    "https://images.unsplash.com/photo-1788909176149-3c31e90e0923",
  "outerwear-denim-jacket":
    "https://images.unsplash.com/photo-1555583743-991174c11425",
  "knitwear-merino-crewneck":
    "https://images.unsplash.com/photo-1714023498660-e4c470b285b7",
  "knitwear-cable-knit":
    "https://images.unsplash.com/photo-1740151430913-e4d2e39a8a85",
  "knitwear-cardigan":
    "https://images.unsplash.com/photo-1611324190899-64438dd49820",
  "knitwear-turtleneck":
    "https://images.unsplash.com/photo-1516914943479-89db7d9ae7f2",
  "shirts-oxford":
    "https://images.unsplash.com/photo-1529284607059-de6f2f0e661f",
  "shirts-linen":
    "https://images.unsplash.com/photo-1792007194806-72a27dd975b0",
  "shirts-flannel":
    "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4",
  "shirts-poplin":
    "https://images.unsplash.com/photo-1598032895455-526c9e347a87",
  "trousers-pleated":
    "https://images.unsplash.com/photo-1789141732594-207d0e61cdf8",
  "trousers-chinos":
    "https://images.unsplash.com/photo-1791573391881-98b6b072e7ff",
  "trousers-denim":
    "https://images.unsplash.com/photo-1714143136372-ddaf8b606da7",
  "trousers-linen":
    "https://images.unsplash.com/photo-1789110520148-bb52ba37759b",
  "essentials-tee":
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
  "essentials-polo":
    "https://images.unsplash.com/photo-1586363090844-099253d6a1cb",
  "essentials-hoodie":
    "https://images.unsplash.com/photo-1611817757591-c3f345024273",
  "essentials-sweatshirt":
    "https://images.unsplash.com/photo-1607160199580-1b0c9b736b66",
} as const

type ImageKey = keyof typeof IMAGES

const image = (key: ImageKey) => unsplash(IMAGES[key])

export type CatalogCategory = {
  handle: string
  name: string
  description: string
  rank: number
}

export type CatalogProduct = {
  handle: string
  title: string
  subtitle: string
  description: string
  category: string
  price: number
  images: string[]
}

export const CATEGORIES: CatalogCategory[] = [
  {
    handle: "outerwear",
    name: "Outerwear",
    description: "Layers built for every season",
    rank: 0,
  },
  {
    handle: "knitwear",
    name: "Knitwear",
    description: "Soft structure, warm texture",
    rank: 1,
  },
  {
    handle: "shirts",
    name: "Shirts",
    description: "Crisp cuts for every day",
    rank: 2,
  },
  {
    handle: "trousers",
    name: "Trousers",
    description: "Tailored and relaxed fits",
    rank: 3,
  },
  {
    handle: "essentials",
    name: "Essentials",
    description: "Tees and basics, done right",
    rank: 4,
  },
]

export const CATALOG: CatalogProduct[] = [
  {
    handle: "wool-overcoat",
    title: "Wool Overcoat",
    subtitle: "Double-faced wool",
    description:
      "A long, clean-lined overcoat in a dense wool blend. Notch lapels, a single-breasted front and deep welt pockets.",
    category: "outerwear",
    price: 189,
    images: [image("outerwear-wool-overcoat")],
  },
  {
    handle: "utility-field-jacket",
    title: "Utility Field Jacket",
    subtitle: "Washed cotton twill",
    description:
      "A four-pocket field jacket in garment-washed cotton twill with a stand collar and adjustable cuffs.",
    category: "outerwear",
    price: 149,
    images: [image("outerwear-field-jacket")],
  },
  {
    handle: "quilted-liner-jacket",
    title: "Quilted Liner Jacket",
    subtitle: "Lightweight insulation",
    description:
      "A light quilted jacket that layers under a coat or wears on its own. Snap front and side pockets.",
    category: "outerwear",
    price: 129,
    images: [image("outerwear-quilted-jacket")],
  },
  {
    handle: "denim-trucker-jacket",
    title: "Denim Trucker Jacket",
    subtitle: "Rigid cotton denim",
    description:
      "The classic trucker in heavyweight denim that softens with wear. Button front and chest pockets.",
    category: "outerwear",
    price: 99,
    images: [image("outerwear-denim-jacket")],
  },
  {
    handle: "merino-crewneck",
    title: "Merino Crewneck",
    subtitle: "Extra-fine merino",
    description:
      "A fine-gauge crewneck in soft merino wool. Light enough for layering, warm enough on its own.",
    category: "knitwear",
    price: 89,
    images: [image("knitwear-merino-crewneck")],
  },
  {
    handle: "cable-knit-sweater",
    title: "Cable Knit Sweater",
    subtitle: "Chunky wool blend",
    description:
      "A heritage cable knit with a relaxed body and ribbed trims, made to be worn for years.",
    category: "knitwear",
    price: 99,
    images: [image("knitwear-cable-knit")],
  },
  {
    handle: "ribbed-cardigan",
    title: "Ribbed Cardigan",
    subtitle: "Cotton-wool rib",
    description:
      "A textured rib cardigan with horn-effect buttons. Wear it open over a tee or buttoned as a top layer.",
    category: "knitwear",
    price: 95,
    images: [image("knitwear-cardigan")],
  },
  {
    handle: "roll-neck-sweater",
    title: "Roll Neck Sweater",
    subtitle: "Soft brushed wool",
    description:
      "A roll neck in brushed wool with a clean, close fit. Pairs with tailoring or denim.",
    category: "knitwear",
    price: 105,
    images: [image("knitwear-turtleneck")],
  },
  {
    handle: "oxford-button-down",
    title: "Oxford Button-Down",
    subtitle: "Garment-washed oxford",
    description:
      "A button-down collar shirt in soft oxford cloth. Relaxed enough for weekends, sharp enough for work.",
    category: "shirts",
    price: 65,
    images: [image("shirts-oxford")],
  },
  {
    handle: "linen-camp-shirt",
    title: "Linen Camp Shirt",
    subtitle: "Pure linen",
    description:
      "A breathable linen shirt with a camp collar and straight hem, made for warm days.",
    category: "shirts",
    price: 59,
    images: [image("shirts-linen")],
  },
  {
    handle: "flannel-overshirt",
    title: "Flannel Overshirt",
    subtitle: "Brushed cotton flannel",
    description:
      "A heavier overshirt in brushed flannel with two chest pockets. Works as a shirt or a light jacket.",
    category: "shirts",
    price: 75,
    images: [image("shirts-flannel")],
  },
  {
    handle: "poplin-dress-shirt",
    title: "Poplin Dress Shirt",
    subtitle: "Crisp cotton poplin",
    description:
      "A crisp poplin shirt with a spread collar and a clean, tailored fit.",
    category: "shirts",
    price: 69,
    images: [image("shirts-poplin")],
  },
  {
    handle: "pleated-wool-trousers",
    title: "Pleated Wool Trousers",
    subtitle: "Tropical wool",
    description:
      "Single-pleat trousers in lightweight wool with a high rise and a tapered leg.",
    category: "trousers",
    price: 95,
    images: [image("trousers-pleated")],
  },
  {
    handle: "relaxed-chinos",
    title: "Relaxed Chinos",
    subtitle: "Cotton twill",
    description:
      "Everyday chinos in soft cotton twill with a relaxed, straight leg.",
    category: "trousers",
    price: 69,
    images: [image("trousers-chinos")],
  },
  {
    handle: "straight-leg-denim",
    title: "Straight Leg Denim",
    subtitle: "Mid-weight denim",
    description:
      "A straight-leg jean in mid-weight denim with a classic five-pocket build.",
    category: "trousers",
    price: 79,
    images: [image("trousers-denim")],
  },
  {
    handle: "drawstring-linen-trousers",
    title: "Drawstring Linen Trousers",
    subtitle: "Washed linen",
    description:
      "Easy linen trousers with a drawstring waist and a wide, relaxed leg.",
    category: "trousers",
    price: 65,
    images: [image("trousers-linen")],
  },
  {
    handle: "heavyweight-tee",
    title: "Heavyweight Tee",
    subtitle: "240 gsm cotton",
    description:
      "A boxy, heavyweight tee in dense cotton jersey that holds its shape wash after wash.",
    category: "essentials",
    price: 35,
    images: [image("essentials-tee")],
  },
  {
    handle: "pique-polo",
    title: "Pique Polo",
    subtitle: "Cotton pique",
    description:
      "A classic polo in textured cotton pique with a two-button placket.",
    category: "essentials",
    price: 45,
    images: [image("essentials-polo")],
  },
  {
    handle: "loopback-hoodie",
    title: "Loopback Hoodie",
    subtitle: "Brushed loopback cotton",
    description:
      "A heavyweight hoodie in loopback cotton with a double-layer hood and kangaroo pocket.",
    category: "essentials",
    price: 75,
    images: [image("essentials-hoodie")],
  },
  {
    handle: "crew-sweatshirt",
    title: "Crew Sweatshirt",
    subtitle: "Loopback cotton",
    description:
      "A clean crewneck sweatshirt with ribbed trims and a relaxed fit.",
    category: "essentials",
    price: 65,
    images: [image("essentials-sweatshirt")],
  },
]
