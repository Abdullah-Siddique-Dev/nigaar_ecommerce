import { ChangeEvent, FormEvent, useState } from "react"

import { saveAccountDetails } from "@lib/data/customer"
import useSave from "@lib/hooks/use-save"
import { HttpTypes } from "@medusajs/types"
import AuthField from "@modules/account/components/auth-field"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import SaveMessage from "./save-message"

const DetailsForm = ({ customer }: { customer: HttpTypes.StoreCustomer }) => {
  const saved = {
    first_name: customer.first_name ?? "",
    last_name: customer.last_name ?? "",
    phone: customer.phone ?? "",
  }
  const [values, setValues] = useState(saved)
  const { save, isSaving, result, setResult } = useSave()

  const isChanged = (Object.keys(saved) as (keyof typeof saved)[]).some(
    (name) => values[name].trim() !== saved[name].trim()
  )

  const getFieldProps = (name: keyof typeof saved) => ({
    name,
    value: values[name],
    onChange: ({ target }: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [name]: target.value }))
      setResult(null)
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    save(() => saveAccountDetails(values))
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="max-w-[560px]"
      data-testid="details-form"
    >
      <h2 className="sr-only">Account details</h2>
      <div className="flex flex-col gap-y-5">
        <div className="grid gap-x-4 gap-y-5 xsmall:grid-cols-2">
          <AuthField
            {...getFieldProps("first_name")}
            label="First name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <AuthField
            {...getFieldProps("last_name")}
            label="Last name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
        </div>
        <AuthField
          {...getFieldProps("phone")}
          label="Phone"
          type="tel"
          autoComplete="tel"
          data-testid="phone-input"
        />
        <div>
          <p className="text-[15px] leading-5">Email</p>
          <p
            className="mt-2 break-words text-base leading-6"
            data-testid="customer-email"
          >
            {customer.email}
          </p>
          <p className="mt-1 text-base leading-6 text-ui-fg-subtle">
            <LocalizedClientLink href="/contact" className="link-ink">
              Contact us
            </LocalizedClientLink>{" "}
            to change it.
          </p>
        </div>
      </div>
      <SaveMessage result={result} success="Your details are saved." />
      <Button
        type="submit"
        size="large"
        className="mt-7 w-full !text-[13px] xsmall:w-auto"
        disabled={!isChanged}
        isLoading={isSaving}
        data-testid="save-button"
      >
        Save
      </Button>
    </form>
  )
}

export default DetailsForm
