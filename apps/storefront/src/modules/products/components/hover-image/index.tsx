"use client"

import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

type HoverImageProps = {
  src: string
  sizes: string
}

/**
 * Fades over a card's photo while the card is hovered. Goes inside a link with
 * the `group` class. The photo loads on the first hover, so pages don't get
 * heavier and phones never load it.
 */
const HoverImage = ({ src, sizes }: HoverImageProps) => {
  const wrapper = useRef<HTMLDivElement>(null)
  const [isRequested, setIsRequested] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const card = wrapper.current?.closest("a")

    if (!card || !window.matchMedia("(hover: hover)").matches) {
      return
    }

    const request = () => setIsRequested(true)

    card.addEventListener("pointerenter", request)
    card.addEventListener("focus", request)

    return () => {
      card.removeEventListener("pointerenter", request)
      card.removeEventListener("focus", request)
    }
  }, [])

  return (
    <div
      ref={wrapper}
      aria-hidden
      className={clx(
        // Its own background, so the first photo never shows through.
        "absolute inset-0 bg-nigaar-sand opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none",
        isLoaded && "group-hover:opacity-100 group-focus-visible:opacity-100"
      )}
      data-testid="hover-image"
    >
      {isRequested && (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          loading="eager"
          draggable={false}
          className="object-cover object-center"
          onLoad={() => setIsLoaded(true)}
        />
      )}
    </div>
  )
}

export default HoverImage
