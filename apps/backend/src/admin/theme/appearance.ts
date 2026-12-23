import "./nigaar.css"

/** The names match the data-palette values in palettes.css. */
export const PALETTES = [
  { id: "cobalt", name: "Cobalt" },
  { id: "graphite", name: "Graphite" },
  { id: "midnight", name: "Midnight" },
  { id: "emerald", name: "Emerald" },
  { id: "burgundy", name: "Burgundy" },
] as const

export const MODES = [
  { id: "light", name: "Light" },
  { id: "dark", name: "Dark" },
  { id: "system", name: "System" },
] as const

export type Palette = (typeof PALETTES)[number]["id"]
export type Mode = (typeof MODES)[number]["id"]

// Both choices are saved in this browser. The mode uses Medusa's own key, so
// Medusa starts with the same one.
const PALETTE_KEY = "nigaar_admin_palette"
const MODE_KEY = "medusa_admin_theme"

const systemDark = window.matchMedia("(prefers-color-scheme: dark)")

export const getPalette = (): Palette => {
  const saved = localStorage.getItem(PALETTE_KEY)

  return PALETTES.find(({ id }) => id === saved)?.id ?? "cobalt"
}

export const getMode = (): Mode => {
  const saved = localStorage.getItem(MODE_KEY)

  return MODES.find(({ id }) => id === saved)?.id ?? "light"
}

const apply = () => {
  const mode = getMode()
  const dark = mode === "dark" || (mode === "system" && systemDark.matches)
  const root = document.documentElement

  // Change all colors at once. Without this, each one fades on its own.
  const noTransitions = document.createElement("style")
  noTransitions.textContent = "*, *::before, *::after { transition: none !important }"
  document.head.append(noTransitions)

  root.dataset.palette = getPalette()
  root.classList.toggle("dark", dark)
  root.classList.toggle("light", !dark)
  root.style.colorScheme = dark ? "dark" : "light"

  // Reading a style makes the browser apply the new colors first.
  void getComputedStyle(root).color
  noTransitions.remove()
}

export const setPalette = (palette: Palette) => {
  localStorage.setItem(PALETTE_KEY, palette)
  apply()
}

export const setMode = (mode: Mode) => {
  localStorage.setItem(MODE_KEY, mode)
  apply()
}

// This runs before the admin renders. Medusa follows the device when nothing is
// saved, so save the default for it to read.
localStorage.setItem(MODE_KEY, getMode())
apply()

// Follow the device in system mode, and changes made in another tab.
systemDark.addEventListener("change", apply)
window.addEventListener("storage", apply)
