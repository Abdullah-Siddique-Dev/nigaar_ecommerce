// Set by Medusa when it builds the admin.
declare const __BACKEND_URL__: string | undefined

/** Reads from the backend as the signed-in admin user. */
export async function getJson<T>(
  path: string,
  query: Record<string, string> = {}
): Promise<T> {
  const base = (__BACKEND_URL__ ?? "/").replace(/\/+$/, "")
  const response = await fetch(`${base}${path}?${new URLSearchParams(query)}`, {
    credentials: "include",
  })

  if (!response.ok) {
    // Medusa's admin reads `status`: it doesn't try again after a 4xx.
    throw Object.assign(new Error(response.statusText), {
      status: response.status,
    })
  }

  return response.json()
}
