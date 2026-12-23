import { Metadata } from "next"

import CategoryGrid from "@modules/home/components/category-grid"
import FeatureBanner from "@modules/home/components/feature-banner"
import Hero from "@modules/home/components/hero"
import NewSeason from "@modules/home/components/new-season"
import ServiceBand from "@modules/home/components/service-band"
import { HOME_IMAGERY, HOME_PRODUCTS } from "@modules/home/imagery"
import { createProductPicker } from "@modules/home/pick-products"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import { getRegionPolicies } from "@lib/util/store-policies"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    title: `${STORE_NAME} | Crafted to endure`,
    description: `Shop the new season at ${STORE_NAME}.`,
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const [{ collections }, categories, { response: productResponse }] =
    await Promise.all([
      listCollections({ fields: "id,handle,title" }),
      listCategories({
        fields: "id,name,handle,description,rank,parent_category_id",
      }).catch(() => []),
      listProducts({
        countryCode,
        queryParams: {
          limit: 40,
          fields:
            "*variants.calculated_price,+variants.inventory_quantity,*categories",
        },
      }),
    ])

  const products = productResponse.products
  const topCategories = categories
    .filter((category) => !category.parent_category_id)
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
  const featuredCollection =
    collections.find((collection) => collection.handle === "new-season") ??
    collections[0] ??
    null
  const collectionHref = featuredCollection
    ? `/collections/${featuredCollection.handle}`
    : "/store"
  const knitwear = topCategories.find(
    (category) => category.handle === "knitwear"
  )
  const pickProducts = createProductPicker(products)

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero
        imageUrl={HOME_IMAGERY.hero.url}
        imageAlt={HOME_IMAGERY.hero.alt}
        collectionHref={collectionHref}
        products={pickProducts(HOME_PRODUCTS.hero)}
      />
      <ServiceBand
        policies={getRegionPolicies(region)}
        countryCode={countryCode}
      />
      <NewSeason
        products={pickProducts(HOME_PRODUCTS.newSeason)}
        total={productResponse.count}
      />
      <FeatureBanner
        href={knitwear ? `/categories/${knitwear.handle}` : collectionHref}
        imageUrl={HOME_IMAGERY.banner.url}
        imageAlt={HOME_IMAGERY.banner.alt}
        products={pickProducts(HOME_PRODUCTS.banner)}
      />
      <CategoryGrid categories={topCategories} products={products} />
    </>
  )
}
