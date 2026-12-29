import { useRef, useState } from "react"

import { deleteCustomerAddress, setDefaultAddress } from "@lib/data/customer"
import useSave from "@lib/hooks/use-save"
import { HttpTypes } from "@medusajs/types"
import SaveMessage from "./save-message"

const ACTION_CLASSES =
  "h-11 text-base underline underline-offset-4 hover:decoration-2 disabled:opacity-50"

type AddressCardProps = {
  address: HttpTypes.StoreCustomerAddress
  countryName: string
  onEdit: () => void
}

const AddressCard = ({ address, countryName, onEdit }: AddressCardProps) => {
  const [isRemoving, setIsRemoving] = useState(false)
  const { save, isSaving, result } = useSave()
  // "Keep" and "Set as default" disappear when used, so the card takes the focus.
  const card = useRef<HTMLLIElement>(null)
  const focusCard = () => card.current?.focus()
  const name = [address.first_name, address.last_name].filter(Boolean).join(" ")
  const lines = [
    address.company,
    [address.address_1, address.address_2].filter(Boolean).join(", "),
    [address.postal_code, address.city].filter(Boolean).join(" "),
    address.province,
    countryName,
    address.phone,
  ].filter(Boolean)

  return (
    <li
      ref={card}
      tabIndex={-1}
      className="flex flex-col border border-nigaar-stone p-5 outline-none"
      data-testid="address-container"
    >
      <div className="flex items-start justify-between gap-x-4 text-base leading-6">
        <p className="min-w-0 break-words font-medium">{name}</p>
        {address.is_default_shipping && (
          <span
            className="bg-nigaar-sand px-2 text-sm leading-6"
            data-testid="default-address"
          >
            Default
          </span>
        )}
      </div>
      <address className="mb-4 mt-1 break-words text-base not-italic leading-6 text-ui-fg-subtle">
        {lines.map((line, index) => (
          <span key={index} className="block">
            {line}
          </span>
        ))}
      </address>
      <div className="mt-auto">
        <SaveMessage result={result} />
        {isRemoving ? (
          <div className="flex flex-wrap items-center gap-x-5">
            <span className="text-base">Remove this address?</span>
            <button
              type="button"
              autoFocus
              disabled={isSaving}
              onClick={() => save(() => deleteCustomerAddress(address.id))}
              className={ACTION_CLASSES}
              data-testid="address-confirm-delete-button"
            >
              Remove
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setIsRemoving(false)
                focusCard()
              }}
              className={ACTION_CLASSES}
            >
              Keep
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-x-5">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit the address of ${name}`}
              className={ACTION_CLASSES}
              data-testid="address-edit-button"
            >
              Edit
            </button>
            {!address.is_default_shipping && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() =>
                  save(() => setDefaultAddress(address.id), focusCard)
                }
                className={ACTION_CLASSES}
                data-testid="address-default-button"
              >
                Set as default
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsRemoving(true)}
              aria-label={`Remove the address of ${name}`}
              className={ACTION_CLASSES}
              data-testid="address-delete-button"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    </li>
  )
}

export default AddressCard
