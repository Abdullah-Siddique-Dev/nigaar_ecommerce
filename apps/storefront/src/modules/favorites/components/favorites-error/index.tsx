"use client"

import { XMark } from "@medusajs/icons"
import { useEffect } from "react"

const VISIBLE_FOR_MS = 8000

type FavoritesErrorProps = {
  message: string | null
  onClose: () => void
}

/**
 * Says that the server refused a change, after the heart went back. Sits below
 * the header, also while the bar above the header is in view.
 */
const FavoritesError = ({ message, onClose }: FavoritesErrorProps) => {
  useEffect(() => {
    if (!message) {
      return
    }

    const timer = setTimeout(onClose, VISIBLE_FOR_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message])

  // Always on the page, so screen readers notice when a message appears.
  return (
    <div
      role="alert"
      className="pointer-events-none fixed inset-x-4 top-28 z-[70] flex justify-center small:top-32"
    >
      {message && (
        <div
          className="pointer-events-auto flex max-w-[640px] items-center gap-x-2 bg-nigaar-ink py-2 pl-5 pr-2 text-base leading-6 text-nigaar-cream"
          data-testid="favorites-error"
        >
          <p className="py-2">{message}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close message"
            className="flex h-11 w-11 shrink-0 items-center justify-center hover:opacity-60"
          >
            <XMark />
          </button>
        </div>
      )}
    </div>
  )
}

export default FavoritesError
