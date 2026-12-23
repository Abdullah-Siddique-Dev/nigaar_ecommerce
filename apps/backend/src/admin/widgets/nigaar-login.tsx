import { defineWidgetConfig } from "@medusajs/admin-sdk"

import "../theme/appearance"

/** Marks the login page so the theme can style it. Shows nothing itself. */
const NigaarLogin = () => <span data-nigaar-login hidden />

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default NigaarLogin
