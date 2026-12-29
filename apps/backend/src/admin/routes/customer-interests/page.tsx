import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Thumbnail } from "@medusajs/dashboard/components"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import type { InterestStats } from "../../../lib/interest-stats"
import { BarList } from "../../components/bar-list"
import { getJson } from "../../lib/get-json"

const MONTHS = 6

const percent = (part: number, whole: number) =>
  `${Math.round((part / (whole || 1)) * 100)}%`

const average = (total: number, count: number) =>
  (total / (count || 1)).toLocaleString("en", { maximumFractionDigits: 1 })

/** The accounts created in each of the last months, in this device's time. */
const getNewCustomers = () => {
  const now = new Date()
  const start = (month: number) =>
    new Date(now.getFullYear(), now.getMonth() - MONTHS + 1 + month, 1)

  return Promise.all(
    Array.from({ length: MONTHS }, async (_, month) => {
      const { count } = await getJson<{ count: number }>("/admin/customers", {
        has_account: "true",
        "created_at[$gte]": start(month).toISOString(),
        "created_at[$lt]": start(month + 1).toISOString(),
        fields: "id",
        limit: "1",
      })
      const label = start(month).toLocaleDateString("en", {
        month: "long",
        year: "numeric",
      })

      return { id: label, label, value: count }
    })
  )
}

const Card = ({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) => (
  <Container className="p-0">
    <div className="border-ui-border-base border-b px-6 py-4">
      <Heading level="h2">{title}</Heading>
      <Text size="small" className="text-ui-fg-subtle">
        {description}
      </Text>
    </div>
    <div className="px-6 py-5">{children}</div>
  </Container>
)

const Message = ({
  isError,
  onRetry,
}: {
  isError: boolean
  onRetry: () => void
}) =>
  isError ? (
    <div role="alert" className="flex flex-col items-start gap-3">
      <Text size="small">The numbers couldn&apos;t be loaded.</Text>
      <Button size="small" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  ) : (
    <Text size="small" className="text-ui-fg-subtle">
      Loading...
    </Text>
  )

const Totals = ({ stats }: { stats: InterestStats }) => {
  const totals = [
    {
      label: "Customers",
      value: stats.customers.toLocaleString("en"),
      note: "With an account",
    },
    {
      label: "Chose interests",
      value: percent(stats.customers_with_interests, stats.customers),
      note: `${stats.customers_with_interests} of ${stats.customers} customers`,
    },
    {
      label: "Interests per customer",
      value: average(stats.choices, stats.customers),
      note: `${average(
        stats.choices,
        stats.customers_with_interests
      )} among those who chose`,
    },
    {
      label: "Favorites",
      value: stats.favorites.toLocaleString("en"),
      note: `Saved by ${stats.customers_with_favorites} of ${stats.customers} customers`,
    },
  ]

  return (
    <dl className="bg-ui-border-base grid grid-cols-2 gap-px xl:grid-cols-4">
      {totals.map(({ label, value, note }) => (
        <div key={label} className="bg-ui-bg-base px-6 py-4">
          <dt className="txt-compact-small text-ui-fg-subtle">{label}</dt>
          <dd className="my-1 text-3xl font-medium">{value}</dd>
          <dd className="txt-compact-xsmall text-ui-fg-subtle">{note}</dd>
        </div>
      ))}
    </dl>
  )
}

const InterestCharts = ({ stats }: { stats: InterestStats }) => {
  const groups = [...new Set(stats.interests.map(({ group }) => group))]
  const max = Math.max(...stats.interests.map(({ customers }) => customers))

  return (
    <div className="grid gap-3 xl:grid-cols-3">
      {groups.map((group) => (
        <Card
          key={group}
          title={group}
          description="Customers per interest"
        >
          <BarList
            max={max}
            bars={stats.interests
              .filter((interest) => interest.group === group)
              .sort((a, b) => b.customers - a.customers)
              .map(({ id, name, customers }) => ({
                id,
                label: name,
                value: customers,
                note: `${percent(
                  customers,
                  stats.customers_with_interests
                )} of the customers who chose interests`,
              }))}
          />
        </Card>
      ))}
    </div>
  )
}

const SavedProducts = ({ stats }: { stats: InterestStats }) => (
  <Card title="Most saved products" description="Customers who saved each one">
    {stats.products.length ? (
      <BarList
        bars={stats.products.map(({ id, title, thumbnail, favorites }) => ({
          id,
          label: (
            <Link
              to={`/products/${id}`}
              className="hover:text-ui-fg-interactive flex items-center gap-3"
            >
              <span className="hidden shrink-0 sm:block">
                <Thumbnail src={thumbnail} alt="" />
              </span>
              {title}
            </Link>
          ),
          value: favorites,
        }))}
      />
    ) : (
      <Text size="small" className="text-ui-fg-subtle">
        No product is saved yet.
      </Text>
    )}
  </Card>
)

const NewCustomers = () => {
  const { data, isError, refetch } = useQuery({
    queryKey: ["customer-interests", "new-customers"],
    queryFn: getNewCustomers,
    staleTime: 0,
  })

  return (
    <Card
      title="New customers"
      description={`Accounts created in the last ${MONTHS} months, this month so far`}
    >
      {data ? (
        <BarList bars={data} />
      ) : (
        <Message isError={isError} onRetry={refetch} />
      )}
    </Card>
  )
}

const CustomerInterestsPage = () => {
  const {
    data: stats,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["customer-interests", "stats"],
    queryFn: () => getJson<InterestStats>("/admin/customer-interests"),
    staleTime: 0,
  })

  return (
    <div className="flex flex-col gap-3">
      <Container className="overflow-hidden p-0">
        <div className="border-ui-border-base border-b px-6 py-4">
          <Heading>Customer interests</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            What customers with an account like, and the products they save.
          </Text>
        </div>
        {stats ? (
          <Totals stats={stats} />
        ) : (
          <div className="px-6 py-5">
            <Message isError={isError} onRetry={refetch} />
          </div>
        )}
      </Container>
      {stats && <InterestCharts stats={stats} />}
      <div className="grid items-start gap-3 xl:grid-cols-2">
        {stats && <SavedProducts stats={stats} />}
        <NewCustomers />
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Customer interests",
  nested: "/customers",
})

export const handle = {
  breadcrumb: () => "Customer interests",
}

export default CustomerInterestsPage
