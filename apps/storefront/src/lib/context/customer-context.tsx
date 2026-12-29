"use client"

import { retrieveCustomer } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import { usePathname } from "next/navigation"
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"

export type SignedInCustomer = Pick<
  HttpTypes.StoreCustomer,
  "id" | "first_name"
>

interface CustomerContext {
  /** `undefined` until it is known who visits, `null` for guests. */
  customer: SignedInCustomer | null | undefined
  /** Call this when signing out, so the name is gone at once. */
  clearCustomer: () => void
}

const CustomerContext = createContext<CustomerContext | null>(null)

interface CustomerProviderProps {
  customer: SignedInCustomer | null
  children?: React.ReactNode
}

export const CustomerProvider = ({
  customer: serverCustomer,
  children,
}: CustomerProviderProps) => {
  // Statically rendered pages can't read the sign-in cookie, so the customer
  // is loaded in the browser.
  const [clientCustomer, setClientCustomer] = useState<
    SignedInCustomer | null | undefined
  >(undefined)
  const isAccountPage = /^\/[^/]+\/account(\/|$)/.test(usePathname())
  const [wasAccountPage, setWasAccountPage] = useState(isAccountPage)
  const isKnown = useRef(false)

  // Someone who leaves the account pages may just have signed in there. Forget
  // the old answer before the next page shows, not after: a quick click there
  // would still count as a guest's.
  if (wasAccountPage !== isAccountPage) {
    setWasAccountPage(isAccountPage)

    if (!isAccountPage) {
      setClientCustomer(undefined)
    }
  }

  useEffect(() => {
    if (serverCustomer || (isAccountPage && isKnown.current)) {
      return
    }

    let isCurrent = true
    setClientCustomer(undefined)

    retrieveCustomer()
      .catch(() => null)
      .then((customer) => {
        if (isCurrent) {
          isKnown.current = true
          setClientCustomer(
            customer && { id: customer.id, first_name: customer.first_name },
          )
        }
      })

    return () => {
      isCurrent = false
    }
  }, [serverCustomer, isAccountPage])

  return (
    <CustomerContext.Provider
      value={{
        customer: serverCustomer ?? clientCustomer,
        clearCustomer: () => setClientCustomer(null),
      }}
    >
      {children}
    </CustomerContext.Provider>
  )
}

export const useCustomer = () => {
  const context = useContext(CustomerContext)
  if (context === null) {
    throw new Error("useCustomer must be used within a CustomerProvider")
  }
  return context
}
