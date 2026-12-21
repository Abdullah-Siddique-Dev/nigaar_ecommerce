import { Metadata } from "next"

import BestOf from "@modules/home/components/best-of"
import CategoryStrip from "@modules/home/components/category-strip"
import FeatureBanner from "@modules/home/components/feature-banner"
import Hero from "@modules/home/components/hero"
import TrustBadges from "@modules/home/components/trust-badges"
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
        fields:
          "id,name,handle,description,parent_category_id,products.id,products.thumbnail",
      }).catch(() => []),
      listProducts({ countryCode, queryParams: { limit: 8 } }),
    ])

  const products = productResponse.products
  const withImage = products.filter((product) => product.thumbnail)
  const heroProduct = withImage[0]
  const bannerProduct = withImage[1] ?? withImage[0]
  const featuredCollection =
    collections.find((collection) => collection.handle === "new-season") ??
    collections[0] ??
    null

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
        imageUrl={heroProduct?.thumbnail}
        imageAlt={heroProduct?.title}
        productHandle={heroProduct?.handle}
      />
      <CategoryStrip categories={categories} />
      <FeatureBanner
        collection={featuredCollection}
        imageUrl={bannerProduct?.thumbnail}
        imageAlt={bannerProduct?.title}
      />
      <TrustBadges policies={getRegionPolicies(region)} />
      <BestOf products={products} />
    </>
  )
}
