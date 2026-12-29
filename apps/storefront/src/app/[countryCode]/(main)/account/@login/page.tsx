import { Metadata } from "next"

import { retrieveCustomer } from "@lib/data/customer"
import LoginTemplate from "@modules/account/templates/login-template"

// This page also counts for signed-in customers, who see their profile instead.
export async function generateMetadata(): Promise<Metadata> {
  return (await retrieveCustomer())
    ? {}
    : { title: "Sign in", description: "Sign in to your Nigaar account." }
}

export default function Login() {
  return <LoginTemplate />
}
