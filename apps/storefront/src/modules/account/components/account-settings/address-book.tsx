import { useEffect, useMemo, useRef, useState } from "react"

import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import { getCountryOptions } from "@modules/layout/components/country-select"
import AddressCard from "./address-card"
import AddressForm from "./address-form"

type AddressBookProps = {
  addresses: HttpTypes.StoreCustomerAddress[]
  regions: HttpTypes.StoreRegion[]
}

const AddressBook = ({ addresses, regions }: AddressBookProps) => {
  // The address in the form, or "new". The form takes the place of the list.
  const [editing, setEditing] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const wasEditing = useRef(false)
  const lastCount = useRef(addresses.length)
  const countryNames = useMemo(
    () =>
      Object.fromEntries(
        getCountryOptions(regions).map(({ country, label }) => [country, label])
      ),
    [regions]
  )

  // The button that had the focus is gone, with the form or a removed address.
  useEffect(() => {
    if (
      !editing &&
      (wasEditing.current || addresses.length < lastCount.current)
    ) {
      heading.current?.focus()
    }

    wasEditing.current = !!editing
    lastCount.current = addresses.length
  }, [editing, addresses.length])

  if (editing) {
    return (
      <AddressForm
        address={addresses.find(({ id }) => id === editing)}
        isFirst={!addresses.length}
        regions={regions}
        onSaved={() => setEditing(null)}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <div data-testid="addresses">
      <h2 ref={heading} tabIndex={-1} className="sr-only">
        Delivery addresses
      </h2>
      <p className="mb-6 text-base leading-6 text-ui-fg-subtle">
        {addresses.length
          ? "Checkout starts with your default address."
          : "Save an address and checkout will fill it in for you."}
      </p>
      {!!addresses.length && (
        <ul className="mb-6 grid gap-4 medium:grid-cols-2 medium:gap-6">
          {[...addresses]
            .sort(
              (a, b) =>
                Number(b.is_default_shipping) - Number(a.is_default_shipping)
            )
            .map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                countryName={
                  countryNames[address.country_code ?? ""] ??
                  address.country_code?.toUpperCase() ??
                  ""
                }
                onEdit={() => setEditing(address.id)}
              />
            ))}
        </ul>
      )}
      <Button
        type="button"
        size="large"
        className="!text-[13px]"
        onClick={() => setEditing("new")}
        data-testid="add-address-button"
      >
        Add an address
      </Button>
    </div>
  )
}

export default AddressBook
