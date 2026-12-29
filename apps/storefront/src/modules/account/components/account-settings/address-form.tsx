import { useParams } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef } from "react"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import useSave from "@lib/hooks/use-save"
import { HttpTypes } from "@medusajs/types"
import AuthField from "@modules/account/components/auth-field"
import NativeSelect from "@modules/common/components/native-select"
import { Button } from "@modules/common/components/ui"
import { getCountryOptions } from "@modules/layout/components/country-select"
import SaveMessage from "./save-message"

type AddressFormProps = {
  /** The address to change, none for a new one. */
  address?: HttpTypes.StoreCustomerAddress
  /** Makes a new address the default one. */
  isFirst: boolean
  regions: HttpTypes.StoreRegion[]
  onSaved: () => void
  onCancel: () => void
}

const AddressForm = ({
  address,
  isFirst,
  regions,
  onSaved,
  onCancel,
}: AddressFormProps) => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const heading = useRef<HTMLHeadingElement>(null)
  const { save, isSaving, result } = useSave()
  const countries = useMemo(() => getCountryOptions(regions), [regions])

  useEffect(() => heading.current?.focus(), [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    save(
      () =>
        address
          ? updateCustomerAddress(address.id, formData)
          : addCustomerAddress(formData, isFirst),
      onSaved
    )
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="max-w-[560px]"
      data-testid="address-form"
    >
      <h2
        ref={heading}
        tabIndex={-1}
        className="section-title mb-6 outline-none"
      >
        {address ? "Edit address" : "Add an address"}
      </h2>
      <div className="flex flex-col gap-y-5">
        <div className="grid gap-x-4 gap-y-5 xsmall:grid-cols-2">
          <AuthField
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            defaultValue={address?.first_name ?? ""}
            data-testid="first-name-input"
          />
          <AuthField
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            defaultValue={address?.last_name ?? ""}
            data-testid="last-name-input"
          />
        </div>
        <AuthField
          label="Company"
          name="company"
          autoComplete="organization"
          defaultValue={address?.company ?? ""}
          data-testid="company-input"
        />
        <AuthField
          label="Address"
          name="address_1"
          required
          autoComplete="address-line1"
          defaultValue={address?.address_1 ?? ""}
          data-testid="address-1-input"
        />
        <AuthField
          label="Apartment, suite"
          name="address_2"
          autoComplete="address-line2"
          defaultValue={address?.address_2 ?? ""}
          data-testid="address-2-input"
        />
        <div className="grid grid-cols-2 gap-x-4">
          <AuthField
            label="Postal code"
            name="postal_code"
            required
            autoComplete="postal-code"
            defaultValue={address?.postal_code ?? ""}
            data-testid="postal-code-input"
          />
          <AuthField
            label="City"
            name="city"
            required
            autoComplete="address-level2"
            defaultValue={address?.city ?? ""}
            data-testid="city-input"
          />
        </div>
        <AuthField
          label="Province"
          name="province"
          autoComplete="address-level1"
          defaultValue={address?.province ?? ""}
          data-testid="province-input"
        />
        <label className="flex flex-col gap-y-2">
          <span className="text-[15px] leading-5">Country</span>
          <NativeSelect
            name="country_code"
            required
            autoComplete="country"
            defaultValue={address?.country_code ?? countryCode}
            className="h-12 text-base"
            data-testid="country-select"
          >
            {countries.map(({ country, label }) => (
              <option key={country} value={country}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </label>
        <AuthField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={address?.phone ?? ""}
          data-testid="phone-input"
        />
      </div>
      <SaveMessage result={result} />
      <div className="mt-7 flex gap-x-3">
        <Button
          type="submit"
          size="large"
          className="!text-[13px]"
          isLoading={isSaving}
          data-testid="save-button"
        >
          Save
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="large"
          className="!text-[13px]"
          onClick={onCancel}
          data-testid="cancel-button"
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default AddressForm
