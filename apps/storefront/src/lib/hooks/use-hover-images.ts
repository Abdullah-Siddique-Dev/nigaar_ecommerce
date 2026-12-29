"use client"

import { listHoverImages } from "@lib/data/products"
import { useEffect, useState } from "react"

/**
 * Second photos for cards built from search results, which only hold the
 * thumbnail. Keyed by product id.
 */
const useHoverImages = (productIds: string[]) => {
  const [hoverImages, setHoverImages] = useState<Record<string, string>>({})
  const key = productIds.join(",")

  useEffect(() => {
    if (!key || !window.matchMedia("(hover: hover)").matches) {
      return
    }

    let isCurrent = true

    listHoverImages(key.split(","))
      .then((images) => {
        if (isCurrent) {
          setHoverImages(images)
        }
      })
      // The cards keep their first photo.
      .catch(() => {})

    return () => {
      isCurrent = false
    }
  }, [key])

  return hoverImages
}

export default useHoverImages
