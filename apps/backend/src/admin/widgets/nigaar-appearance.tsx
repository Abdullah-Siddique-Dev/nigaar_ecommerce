import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { ComputerDesktop, Moon, Sun, Swatch } from "@medusajs/icons"
import { IconButton, Popover } from "@medusajs/ui"
import { useState } from "react"

import {
  getMode,
  getPalette,
  MODES,
  PALETTES,
  setMode,
  setPalette,
} from "../theme/appearance"

const MODE_ICONS = { light: Sun, dark: Moon, system: ComputerDesktop }

const OPTION =
  "shadow-borders-base transition-fg hover:bg-ui-bg-base-hover has-checked:shadow-borders-interactive-with-active has-focus-visible:shadow-borders-interactive-with-focus flex cursor-pointer items-center rounded-md"

/** A small drawing of the admin in the palette's own colors. */
const Preview = ({ palette }: { palette: string }) => (
  <span
    data-palette={palette}
    aria-hidden
    className="shadow-borders-base flex h-9 w-14 shrink-0 overflow-hidden rounded-sm bg-(--palette-page)"
  >
    <span className="flex w-4 flex-col gap-1 border-e border-(--palette-menu-line) bg-(--palette-menu) px-0.5 py-1">
      <span className="h-1 rounded-full bg-(--palette-menu-text)" />
      <span className="h-1.5 rounded-xs bg-(--palette-menu-open)" />
      <span className="h-1 rounded-full bg-(--palette-menu-text)" />
    </span>
    <span className="flex flex-1 flex-col gap-1 p-1">
      <span className="h-1.5 w-4 self-end rounded-xs bg-(--palette-accent)" />
      <span className="flex-1 rounded-xs bg-(--palette-card)" />
    </span>
  </span>
)

const Options = () => {
  const [palette, choosePalette] = useState(getPalette)
  const [mode, chooseMode] = useState(getMode)

  return (
    <div className="flex flex-col gap-4 p-3">
      <fieldset>
        <legend className="txt-compact-small-plus mb-2">Mode</legend>
        <div className="grid grid-cols-3 gap-2">
          {MODES.map(({ id, name }) => {
            const Icon = MODE_ICONS[id]

            return (
              <label
                key={id}
                className={`${OPTION} txt-compact-small flex-col gap-1 py-2`}
              >
                <input
                  type="radio"
                  name="nigaar-mode"
                  className="sr-only"
                  checked={mode === id}
                  onChange={() => {
                    setMode(id)
                    chooseMode(id)
                  }}
                />
                <Icon className="text-ui-fg-subtle" />
                {name}
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="txt-compact-small-plus mb-2">Theme</legend>
        <div className="flex flex-col gap-2">
          {PALETTES.map(({ id, name }) => (
            <label
              key={id}
              className={`${OPTION} txt-compact-small gap-3 p-1.5`}
            >
              <input
                type="radio"
                name="nigaar-palette"
                className="sr-only"
                checked={palette === id}
                onChange={() => {
                  setPalette(id)
                  choosePalette(id)
                }}
              />
              <Preview palette={id} />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

/** The theme button in the top bar of every page. */
const NigaarAppearance = () => (
  <Popover>
    <Popover.Trigger asChild>
      <IconButton
        variant="transparent"
        size="small"
        className="text-ui-fg-muted hover:text-ui-fg-subtle"
        aria-label="Theme"
      >
        <Swatch />
      </IconButton>
    </Popover.Trigger>
    <Popover.Content
      align="end"
      collisionPadding={8}
      aria-label="Theme"
      className="w-72 overflow-y-auto"
    >
      <Options />
    </Popover.Content>
  </Popover>
)

export const config = defineWidgetConfig({
  zone: "topbar",
})

export default NigaarAppearance
