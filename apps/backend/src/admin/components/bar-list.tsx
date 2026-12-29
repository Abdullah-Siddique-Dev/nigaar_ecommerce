import { Tooltip } from "@medusajs/ui"
import type { ReactNode } from "react"

export type Bar = {
  id: string
  label: ReactNode
  value: number
  /** Shown when the mouse is over the bar. */
  note?: string
}

/**
 * Horizontal bars with the number beside each one. Give lists that are compared
 * with each other the same `max`, so that they use the same scale.
 */
export const BarList = ({
  bars,
  max = Math.max(...bars.map(({ value }) => value)),
}: {
  bars: Bar[]
  max?: number
}) => (
  <ul className="flex flex-col gap-3">
    {bars.map(({ id, label, value, note }) => {
      const bar = (
        <div className="border-ui-border-strong flex min-h-6 items-center gap-2 border-s">
          <div
            aria-hidden
            className="bg-ui-bg-interactive h-4 shrink-0 rounded-e-sm"
            // Leaves room for the number after the longest bar.
            style={{ width: `calc((100% - 3.5rem) * ${value / (max || 1)})` }}
          />
          <span className="txt-compact-small-plus tabular-nums">
            {value.toLocaleString("en")}
          </span>
        </div>
      )

      return (
        <li
          key={id}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3"
        >
          <div className="txt-compact-small">{label}</div>
          {note ? <Tooltip content={note}>{bar}</Tooltip> : bar}
        </li>
      )
    })}
  </ul>
)
