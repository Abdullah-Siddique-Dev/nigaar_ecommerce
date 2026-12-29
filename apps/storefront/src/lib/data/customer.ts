"use server"

import { sdk } from "@lib/config"
import { getSafeReturnPath, RETURN_PATH_FIELD } from "@lib/util/return-path"
import { HttpTypes } from "@medusajs/types"
import { FetchError } from "@medusajs/js-sdk"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheOptions,
  getCacheTag,
  getCartId,
  getPendingCustomer,
  removeAuthToken,
  removeCartId,
  removePendingCustomer,
  setAuthToken,
  setPendingCustomer,
} from "./cookies"

export type CustomerAuthState =
  | { state: "error"; error: string }
  | { state: "verification_required"; email: string }
  | { state: "success" }
  | null

// Requests a verification email for the given customer. The request must be
// authenticated with a token tied to the auth identity (the token returned by
// register or by a login that requires verification).
async function requestVerificationEmail(email: string, token: string) {
  await sdk.auth.verification.request(
    {
      entity_id: email,
      entity_type: "email",
    },
    {
      authorization: `Bearer ${token}`,
    }
  )
}

export const retrieveCustomer =
  async (): Promise<HttpTypes.StoreCustomer | null> => {
    const authHeaders = await getAuthHeaders()

    if (!("authorization" in authHeaders)) return null

    const headers = {
      ...authHeaders,
    }

    const next = {
      ...(await getCacheOptions("customers")),
    }

    return await sdk.client
      .fetch<{ customer: HttpTypes.StoreCustomer }>(`/store/customers/me`, {
        method: "GET",
        query: {
          fields: "*orders",
        },
        headers,
        next,
        cache: "force-cache",
      })
      .then(({ customer }) => customer)
      .catch(() => null)
  }

export async function signup(
  _currentState: unknown,
  formData: FormData
): Promise<CustomerAuthState> {
  const password = formData.get("password") as string
  const customerForm = {
    email: formData.get("email") as string,
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    phone: formData.get("phone") as string,
  }

  try {
    await sdk.auth.register("customer", "emailpass", {
      email: customerForm.email,
      password,
    })
  } catch (error) {
    const fetchError = error as FetchError
    // An existing identity (for example, an admin user with the same email) is
    // expected and handled: the customer can still log in to link a customer
    // record. Any other error is surfaced.
    if (
      fetchError.statusText !== "Unauthorized" ||
      fetchError.message !== "Identity with email already exists"
    ) {
      return { state: "error", error: String(error) }
    }
  }

  // Persist the extra signup fields. The customer record is created during
  // login, which is deferred until after email verification when the backend
  // requires it.
  await setPendingCustomer(customerForm)

  // Continue by logging in. The login response tells us whether the backend
  // requires email verification — we don't need a storefront-side flag.
  return returnAfterLogin(
    await completeLogin(customerForm.email, password),
    formData
  )
}

export async function login(
  _currentState: unknown,
  formData: FormData
): Promise<CustomerAuthState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  return returnAfterLogin(await completeLogin(email, password), formData)
}

/** Goes back to the page that asked the visitor to sign in, if there is one. */
function returnAfterLogin(result: CustomerAuthState, formData: FormData) {
  const returnPath = getSafeReturnPath(formData.get(RETURN_PATH_FIELD))

  if (result?.state === "success" && returnPath) {
    redirect(returnPath)
  }

  return result
}

// Logs the customer in and reconciles the customer record. The behavior is
// driven entirely by the backend's login response, so it works whether or not
// email verification is enabled.
async function completeLogin(
  email: string,
  password: string
): Promise<CustomerAuthState> {
  let result: Awaited<ReturnType<typeof sdk.auth.login>>

  try {
    result = await sdk.auth.login("customer", "emailpass", { email, password })
  } catch (error) {
    return { state: "error", error: String(error) }
  }

  // A `location` is returned by third-party auth providers, which this flow
  // doesn't support.
  if (typeof result === "object" && "location" in result) {
    return {
      state: "error",
      error: "This login method isn't supported by the storefront.",
    }
  }

  // The backend requires email verification and the customer hasn't verified
  // yet. Send the verification email and ask them to check their inbox.
  if (
    typeof result === "object" &&
    "verification_required" in result &&
    result.verification_required
  ) {
    try {
      await requestVerificationEmail(email, result.token)
    } catch {
      // Ignore: the customer can resend from the verification page.
    }
    return { state: "verification_required", email }
  }

  if (typeof result !== "string") {
    return {
      state: "error",
      error: "Authentication requires additional steps that aren't supported.",
    }
  }

  let token = result

  // The token may not be tied to a customer record yet — right after
  // registration, or after verifying a brand-new account. Ask the backend:
  // `/store/customers/me` rejects tokens without a registered actor, so a
  // failed retrieve means we still need to create the customer, then log in
  // again to obtain a customer-bound token.
  const customerExists = await sdk.store.customer
    .retrieve({}, { authorization: `Bearer ${token}` })
    .then(() => true)
    .catch(() => false)

  if (!customerExists) {
    const pending = await getPendingCustomer()

    try {
      await sdk.store.customer.create(
        {
          email,
          first_name: pending?.first_name,
          last_name: pending?.last_name,
          phone: pending?.phone,
        },
        {},
        { authorization: `Bearer ${token}` }
      )

      token = (await sdk.auth.login("customer", "emailpass", {
        email,
        password,
      })) as string
    } catch (error) {
      return { state: "error", error: String(error) }
    }

    await removePendingCustomer()
  }

  await setAuthToken(token)

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag, { expire: 0 })

  try {
    await transferCart()
  } catch (error) {
    return { state: "error", error: String(error) }
  }

  return { state: "success" }
}

// Confirms a customer's email using the token from the verification link.
//
// The confirm route doesn't require authentication, so this works even when the
// customer opens the link on a different device than the one they signed up on.
export async function confirmEmailVerification(
  token: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await sdk.auth.verification.confirm({ code: token })
    return { success: true }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/** Forgets a sign-in that the backend no longer accepts. The cart stays. */
export async function endExpiredSession() {
  await removeAuthToken()

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag, { expire: 0 })
}

export async function signout(countryCode: string) {
  await sdk.auth.logout()

  await removeAuthToken()

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag, { expire: 0 })

  await removeCartId()

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag, { expire: 0 })

  redirect(`/${countryCode}/account`)
}

export async function transferCart() {
  const cartId = await getCartId()

  if (!cartId) {
    return
  }

  const headers = await getAuthHeaders()

  await sdk.store.cart.transferCart(cartId, {}, headers)

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag, { expire: 0 })
}

export type SaveResult = { success: boolean; error: string | null }

/** Runs a change to the signed-in customer and shows it on every page. */
async function saveCustomer(
  change: (headers: Record<string, string>) => Promise<unknown>,
  /** Shows the backend's reason for refusing. Only when it is meant to be read. */
  { showRefusal = false } = {}
): Promise<SaveResult> {
  try {
    await change(await getAuthHeaders())
  } catch (error) {
    if (error instanceof FetchError && error.status === 401) {
      // The page asks to sign in from here on.
      await endExpiredSession()
      return { success: false, error: "Please sign in again." }
    }

    return {
      success: false,
      error:
        showRefusal && error instanceof FetchError && error.status === 400
          ? `${error.message}.`
          : "We couldn't save this. Please try again.",
    }
  }

  revalidateTag(await getCacheTag("customers"), { expire: 0 })

  return { success: true, error: null }
}

export async function saveAccountDetails({
  first_name,
  last_name,
  phone,
}: {
  first_name: string
  last_name: string
  phone: string
}): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.store.customer.update(
      {
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone: phone.trim(),
      },
      {},
      headers
    )
  )
}

export type Interest = {
  id: string
  code: string
  name: string
  /** The tab that the interest is listed under. */
  group: string
  /** A product matches by a tag's value or by a category's handle. */
  match_by: "tag" | "category"
  match_value: string
  is_selected: boolean
}

/** Every interest on offer, `null` when they could not be loaded. */
export async function listInterests(): Promise<Interest[] | null> {
  return sdk.client
    .fetch<{ interests: Interest[] }>("/store/customers/me/interests", {
      method: "GET",
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
    .then(({ interests }) => interests)
    .catch(() => null)
}

/** Replaces the customer's whole list. */
export async function saveInterests(
  interestIds: string[]
): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.client.fetch("/store/customers/me/interests", {
      method: "POST",
      headers,
      body: { interest_ids: interestIds },
    })
  )
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<SaveResult> {
  return saveCustomer(
    (headers) =>
      sdk.client.fetch("/store/customers/me/password", {
        method: "POST",
        headers,
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        },
      }),
    { showRefusal: true }
  )
}

const readAddress = (formData: FormData) =>
  Object.fromEntries(
    [
      "first_name",
      "last_name",
      "company",
      "address_1",
      "address_2",
      "postal_code",
      "city",
      "province",
      "country_code",
      "phone",
    ].map((name) => [name, String(formData.get(name) ?? "").trim()])
  )

export async function addCustomerAddress(
  formData: FormData,
  isDefault: boolean
): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.store.customer.createAddress(
      { ...readAddress(formData), is_default_shipping: isDefault },
      {},
      headers
    )
  )
}

export async function updateCustomerAddress(
  addressId: string,
  formData: FormData
): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.store.customer.updateAddress(
      addressId,
      readAddress(formData),
      {},
      headers
    )
  )
}

/** Medusa takes the mark off the address that had it before. */
export async function setDefaultAddress(
  addressId: string
): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.store.customer.updateAddress(
      addressId,
      { is_default_shipping: true },
      {},
      headers
    )
  )
}

export async function deleteCustomerAddress(
  addressId: string
): Promise<SaveResult> {
  return saveCustomer((headers) =>
    sdk.store.customer.deleteAddress(addressId, headers)
  )
}
