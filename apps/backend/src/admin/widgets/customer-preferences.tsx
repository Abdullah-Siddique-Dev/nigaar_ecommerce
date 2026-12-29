import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type {
  AdminCustomer,
  DetailWidgetProps,
} from "@medusajs/framework/types"
import { Badge, Container, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"

import { getJson } from "../lib/get-json"

type Preferences = {
  interests: { id: string; name: string; group: string }[]
  favorites: number
}

const Details = ({ customerId }: { customerId: string }) => {
  const { data, isError } = useQuery({
    queryKey: ["customer-interests", "customer", customerId],
    queryFn: () =>
      getJson<Preferences>(`/admin/customers/${customerId}/preferences`),
    staleTime: 0,
  })

  if (!data) {
    return (
      <Text size="small" className="text-ui-fg-subtle px-6 py-4">
        {isError ? "The interests couldn't be loaded." : "Loading..."}
      </Text>
    )
  }

  const groups = [...new Set(data.interests.map(({ group }) => group))]

  return (
    <>
      {!groups.length && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          No interests chosen yet.
        </Text>
      )}
      <dl className="divide-y">
        {groups.map((group) => (
          <div key={group} className="px-6 py-4">
            <dt className="txt-compact-small text-ui-fg-subtle mb-2">
              {group}
            </dt>
            <dd className="flex flex-wrap gap-2">
              {data.interests
                .filter((interest) => interest.group === group)
                .map(({ id, name }) => (
                  <Badge key={id} size="small">
                    {name}
                  </Badge>
                ))}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <dt className="txt-compact-small text-ui-fg-subtle">
            Saved favorites
          </dt>
          <dd className="txt-compact-small-plus">{data.favorites}</dd>
        </div>
      </dl>
    </>
  )
}

/** The customer's interests and number of saved products. */
const CustomerPreferences = ({ data }: DetailWidgetProps<AdminCustomer>) => (
  <Container className="divide-y p-0">
    <Heading level="h2" className="px-6 py-4">
      Interests
    </Heading>
    {data.has_account ? (
      <Details customerId={data.id} />
    ) : (
      <Text size="small" className="text-ui-fg-subtle px-6 py-4">
        Guests can&apos;t choose interests or save products.
      </Text>
    )}
  </Container>
)

export const config = defineWidgetConfig({
  zone: "customer.details.side",
})

export default CustomerPreferences
