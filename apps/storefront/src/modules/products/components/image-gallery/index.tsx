"use client"

import { ArrowsPointingOut } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Container } from "@modules/common/components/ui"
import Image from "next/image"
import { useState } from "react"
import ImageViewer from "./viewer"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title: string
}

const ImageGallery = ({ images, title }: ImageGalleryProps) => {
  const [openIndex, setOpenIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="flex items-start relative">
      <div className="flex flex-col flex-1 small:mx-6 medium:mx-16 gap-y-4">
        {images.map((image, index) => {
          return (
            <Container
              key={image.id}
              className="relative aspect-[3/4] w-full overflow-hidden !p-0 !border-0 bg-nigaar-sand"
              id={image.id}
            >
              {!!image.url && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenIndex(index)
                    setIsOpen(true)
                  }}
                  aria-label={`Open photo ${index + 1} of ${
                    images.length
                  } full screen`}
                  className="group absolute inset-0 cursor-zoom-in focus-visible:outline-none"
                  data-testid="gallery-photo"
                >
                  <Image
                    src={image.url}
                    priority={index <= 2 ? true : false}
                    alt={`${title}, photo ${index + 1}`}
                    fill
                    sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
                    className="object-cover"
                  />
                  <span className="absolute end-4 top-4 flex h-12 w-12 items-center justify-center border border-nigaar-ink bg-nigaar-cream text-nigaar-ink transition-colors group-hover:bg-nigaar-ink group-hover:text-white group-focus-visible:ring-2 group-focus-visible:ring-nigaar-ink group-focus-visible:ring-offset-2">
                    <ArrowsPointingOut />
                  </span>
                </button>
              )}
            </Container>
          )
        })}
      </div>
      <ImageViewer
        images={images}
        title={title}
        index={openIndex}
        setIndex={setOpenIndex}
        isOpen={isOpen}
        close={() => setIsOpen(false)}
      />
    </div>
  )
}

export default ImageGallery
