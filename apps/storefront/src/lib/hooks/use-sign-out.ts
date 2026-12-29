import { useParams } from "next/navigation"

import { useCustomer } from "@lib/context/customer-context"
import { signout } from "@lib/data/customer"

const useSignOut = () => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { clearCustomer } = useCustomer()

  return async () => {
    clearCustomer()
    await signout(countryCode)
  }
}

export default useSignOut
