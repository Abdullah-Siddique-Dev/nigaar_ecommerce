import { defineWidgetConfig } from "@medusajs/admin-sdk"

import "../theme/nigaar.css"

// Medusa follows the device's dark mode until someone picks a theme. Start on
// the light one, which matches the storefront. This runs before the admin
// renders, and the theme setting in the user menu still works.
const THEME_KEY = "medusa_admin_theme"

if (!localStorage.getItem(THEME_KEY)) {
  localStorage.setItem(THEME_KEY, "light")
}

/** Marks the login page so the theme can style it. Shows nothing itself. */
const NigaarLogin = () => <span data-nigaar-login hidden />

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default NigaarLogin
