/**
 * Placeholder catalog for seed-nigaar-catalog.ts. Prices are in major units
 * (USD). The pictures are files of the storefront, in
 * apps/storefront/public/images/products. Replace products and pictures in
 * Medusa Admin.
 */

const PICTURES_URL = "https://nigaar.theaquasphere.org/images/products"

const picture = (handle: string) => `${PICTURES_URL}/${handle}-1.jpg`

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
    images: [picture("wool-overcoat")],
  },
  {
    handle: "utility-field-jacket",
    title: "Utility Field Jacket",
    subtitle: "Washed cotton twill",
    description:
      "A four-pocket field jacket in garment-washed cotton twill with a stand collar and adjustable cuffs.",
    category: "outerwear",
    price: 149,
    images: [picture("utility-field-jacket")],
  },
  {
    handle: "quilted-liner-jacket",
    title: "Quilted Liner Jacket",
    subtitle: "Lightweight insulation",
    description:
      "A light quilted jacket that layers under a coat or wears on its own. Snap front and side pockets.",
    category: "outerwear",
    price: 129,
    images: [picture("quilted-liner-jacket")],
  },
  {
    handle: "denim-trucker-jacket",
    title: "Denim Trucker Jacket",
    subtitle: "Rigid cotton denim",
    description:
      "The classic trucker in heavyweight denim that softens with wear. Button front and chest pockets.",
    category: "outerwear",
    price: 99,
    images: [picture("denim-trucker-jacket")],
  },
  {
    handle: "merino-crewneck",
    title: "Merino Crewneck",
    subtitle: "Extra-fine merino",
    description:
      "A fine-gauge crewneck in soft merino wool. Light enough for layering, warm enough on its own.",
    category: "knitwear",
    price: 89,
    images: [picture("merino-crewneck")],
  },
  {
    handle: "cable-knit-sweater",
    title: "Cable Knit Sweater",
    subtitle: "Chunky wool blend",
    description:
      "A heritage cable knit with a relaxed body and ribbed trims, made to be worn for years.",
    category: "knitwear",
    price: 99,
    images: [picture("cable-knit-sweater")],
  },
  {
    handle: "ribbed-cardigan",
    title: "Ribbed Cardigan",
    subtitle: "Cotton-wool rib",
    description:
      "A textured rib cardigan with horn-effect buttons. Wear it open over a tee or buttoned as a top layer.",
    category: "knitwear",
    price: 95,
    images: [picture("ribbed-cardigan")],
  },
  {
    handle: "roll-neck-sweater",
    title: "Roll Neck Sweater",
    subtitle: "Soft brushed wool",
    description:
      "A roll neck in brushed wool with a clean, close fit. Pairs with tailoring or denim.",
    category: "knitwear",
    price: 105,
    images: [picture("roll-neck-sweater")],
  },
  {
    handle: "oxford-button-down",
    title: "Oxford Button-Down",
    subtitle: "Garment-washed oxford",
    description:
      "A button-down collar shirt in soft oxford cloth. Relaxed enough for weekends, sharp enough for work.",
    category: "shirts",
    price: 65,
    images: [picture("oxford-button-down")],
  },
  {
    handle: "linen-camp-shirt",
    title: "Linen Camp Shirt",
    subtitle: "Pure linen",
    description:
      "A breathable linen shirt with a camp collar and straight hem, made for warm days.",
    category: "shirts",
    price: 59,
    images: [picture("linen-camp-shirt")],
  },
  {
    handle: "flannel-overshirt",
    title: "Flannel Overshirt",
    subtitle: "Brushed cotton flannel",
    description:
      "A heavier overshirt in brushed flannel with two chest pockets. Works as a shirt or a light jacket.",
    category: "shirts",
    price: 75,
    images: [picture("flannel-overshirt")],
  },
  {
    handle: "poplin-dress-shirt",
    title: "Poplin Dress Shirt",
    subtitle: "Crisp cotton poplin",
    description:
      "A crisp poplin shirt with a spread collar and a clean, tailored fit.",
    category: "shirts",
    price: 69,
    images: [picture("poplin-dress-shirt")],
  },
  {
    handle: "pleated-wool-trousers",
    title: "Pleated Wool Trousers",
    subtitle: "Tropical wool",
    description:
      "Single-pleat trousers in lightweight wool with a high rise and a tapered leg.",
    category: "trousers",
    price: 95,
    images: [picture("pleated-wool-trousers")],
  },
  {
    handle: "relaxed-chinos",
    title: "Relaxed Chinos",
    subtitle: "Cotton twill",
    description:
      "Everyday chinos in soft cotton twill with a relaxed, straight leg.",
    category: "trousers",
    price: 69,
    images: [picture("relaxed-chinos")],
  },
  {
    handle: "straight-leg-denim",
    title: "Straight Leg Denim",
    subtitle: "Mid-weight denim",
    description:
      "A straight-leg jean in mid-weight denim with a classic five-pocket build.",
    category: "trousers",
    price: 79,
    images: [picture("straight-leg-denim")],
  },
  {
    handle: "drawstring-linen-trousers",
    title: "Drawstring Linen Trousers",
    subtitle: "Washed linen",
    description:
      "Easy linen trousers with a drawstring waist and a wide, relaxed leg.",
    category: "trousers",
    price: 65,
    images: [picture("drawstring-linen-trousers")],
  },
  {
    handle: "heavyweight-tee",
    title: "Heavyweight Tee",
    subtitle: "240 gsm cotton",
    description:
      "A boxy, heavyweight tee in dense cotton jersey that holds its shape wash after wash.",
    category: "essentials",
    price: 35,
    images: [picture("heavyweight-tee")],
  },
  {
    handle: "pique-polo",
    title: "Pique Polo",
    subtitle: "Cotton pique",
    description:
      "A classic polo in textured cotton pique with a two-button placket.",
    category: "essentials",
    price: 45,
    images: [picture("pique-polo")],
  },
  {
    handle: "loopback-hoodie",
    title: "Loopback Hoodie",
    subtitle: "Brushed loopback cotton",
    description:
      "A heavyweight hoodie in loopback cotton with a double-layer hood and kangaroo pocket.",
    category: "essentials",
    price: 75,
    images: [picture("loopback-hoodie")],
  },
  {
    handle: "crew-sweatshirt",
    title: "Crew Sweatshirt",
    subtitle: "Loopback cotton",
    description:
      "A clean crewneck sweatshirt with ribbed trims and a relaxed fit.",
    category: "essentials",
    price: 65,
    images: [picture("crew-sweatshirt")],
  },
]
