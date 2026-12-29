"use client"

import { ArrowLeft, ArrowRight } from "@medusajs/icons"
import React, { useEffect, useRef, useState } from "react"

type ProductRowScrollerProps = {
  label: string
  heading: React.ReactNode
  link: React.ReactNode
  children: React.ReactNode
}

const ARROW_CLASSES =
  "flex h-12 w-12 items-center justify-center border border-nigaar-ink text-nigaar-ink transition-colors hover:bg-nigaar-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nigaar-ink focus-visible:ring-offset-2 focus-visible:ring-offset-nigaar-cream disabled:pointer-events-none disabled:border-nigaar-stone disabled:text-nigaar-stone"

const ProductRowScroller = ({
  label,
  heading,
  link,
  children,
}: ProductRowScrollerProps) => {
  const list = useRef<HTMLUListElement>(null)
  const [isAtStart, setIsAtStart] = useState(true)
  const [isAtEnd, setIsAtEnd] = useState(false)

  useEffect(() => {
    const element = list.current

    if (!element) {
      return
    }

    const update = () => {
      // A pixel of slack, browsers round the scroll position.
      setIsAtStart(element.scrollLeft <= 1)
      setIsAtEnd(
        element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
      )
    }

    update()
    element.addEventListener("scroll", update, { passive: true })
    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(element)

    return () => {
      element.removeEventListener("scroll", update)
      resizeObserver.disconnect()
    }
  }, [])

  const scroll = (direction: 1 | -1) => {
    const element = list.current

    // Snapping lines the products up again after moving most of the width.
    element?.scrollBy({ left: direction * element.clientWidth * 0.8 })
  }

  return (
    <>
      <div className="mb-10 flex items-end justify-between gap-x-6">
        {heading}
        <div className="flex shrink-0 items-center gap-x-6">
          {link}
          <div className="hidden gap-x-2 small:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={isAtStart}
              aria-label="Previous products"
              className={ARROW_CLASSES}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={isAtEnd}
              aria-label="Next products"
              className={ARROW_CLASSES}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>

      <ul
        ref={list}
        aria-label={label}
        className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-x-4 overflow-x-auto overscroll-x-contain px-6 motion-safe:scroll-smooth small:-m-1 small:scroll-px-1 small:gap-x-6 small:p-1"
      >
        {children}
      </ul>
    </>
  )
}

export default ProductRowScroller
