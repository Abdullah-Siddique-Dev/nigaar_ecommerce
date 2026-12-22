import { Heading, Text } from "@modules/common/components/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div className="py-32 px-2 flex flex-col justify-center items-center text-center" data-testid="empty-cart-message">
      <Heading
        level="h1"
        className="page-title"
      >
        Your cart is empty
      </Heading>
      <Text className="text-sm text-nigaar-taupe mt-4 mb-8 max-w-[32rem]">
        Explore the new season and find something made to last.
      </Text>
      <LocalizedClientLink
        href="/store"
        className="bg-nigaar-ink text-white text-[11px] uppercase tracking-[0.22em] px-8 py-4 hover:bg-black transition-colors"
      >
        Shop now
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
