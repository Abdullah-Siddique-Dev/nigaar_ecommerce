"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { ArrowLeft, ArrowRight, Minus, Plus, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import React, { useLayoutEffect, useRef, useState } from "react"

type ImageViewerProps = {
  images: HttpTypes.StoreProductImage[]
  title: string
  index: number
  setIndex: (index: number) => void
  isOpen: boolean
  close: () => void
}

/** Size of the enlarged photo, and the spot to look at as a share of it. */
type Zoom = { width: number; height: number; x: number; y: number }

const SWIPE_DISTANCE = 50
const DRAG_DISTANCE = 4

const BUTTON_CLASSES =
  "flex h-12 w-12 items-center justify-center border border-nigaar-ink bg-nigaar-cream text-nigaar-ink transition-colors hover:bg-nigaar-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nigaar-ink focus-visible:ring-offset-2 focus-visible:ring-offset-nigaar-cream aria-disabled:cursor-default aria-disabled:border-nigaar-stone aria-disabled:text-nigaar-stone aria-disabled:hover:bg-nigaar-cream aria-disabled:hover:text-nigaar-stone"

/** Full-screen photos of a product, with zoom. */
const ImageViewer = ({
  images,
  title,
  index,
  setIndex,
  isOpen,
  close,
}: ImageViewerProps) => {
  const frame = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; hasMoved: boolean } | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [zoom, setZoom] = useState<Zoom | null>(null)

  const image = images[index]

  useLayoutEffect(() => {
    const element = frame.current

    if (zoom && element) {
      element.scrollTo({
        left: zoom.x * zoom.width - element.clientWidth / 2,
        top: zoom.y * zoom.height - element.clientHeight / 2,
      })
    }
  }, [zoom])

  const show = (next: number) => {
    if (next >= 0 && next < images.length) {
      setZoom(null)
      setIndex(next)
    }
  }

  const toggleZoom = (x = 0.5, y = 0.5) => {
    if (zoom || !photo.current) {
      setZoom(null)
      return
    }

    const { width, height } = photo.current.getBoundingClientRect()
    // Full resolution, and at least twice the size it has on the screen.
    const scale = Math.max(photo.current.naturalWidth / width, 2)

    setZoom({ width: width * scale, height: height * scale, x, y })
  }

  const handleClose = () => {
    setZoom(null)
    close()
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      show(index - 1)
    } else if (event.key === "ArrowRight") {
      show(index + 1)
    }
  }

  // Touch screens scroll the enlarged photo by themselves, a mouse drags it.
  const handlePointerDown = (event: React.PointerEvent) => {
    if (zoom && event.pointerType === "mouse" && event.button === 0) {
      drag.current = { x: event.clientX, y: event.clientY, hasMoved: false }
    } else {
      drag.current = null
    }
  }

  const handlePointerMove = (event: React.PointerEvent) => {
    const start = drag.current

    if (!start || event.buttons !== 1) {
      return
    }

    const x = event.clientX - start.x
    const y = event.clientY - start.y

    if (start.hasMoved || Math.hypot(x, y) > DRAG_DISTANCE) {
      frame.current?.scrollBy(-x, -y)
      drag.current = { x: event.clientX, y: event.clientY, hasMoved: true }
    }
  }

  const handlePhotoClick = (event: React.MouseEvent) => {
    // Letting go of a dragged photo is not a click on it.
    if (drag.current?.hasMoved) {
      return
    }

    const box = event.currentTarget.getBoundingClientRect()

    toggleZoom(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height
    )
  }

  const handleTouchStart = (event: React.TouchEvent) => {
    const isPinched = (window.visualViewport?.scale ?? 1) > 1

    touch.current =
      zoom || isPinched || event.touches.length > 1
        ? null
        : { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touch.current
    touch.current = null

    if (!start) {
      return
    }

    const x = event.changedTouches[0].clientX - start.x
    const y = event.changedTouches[0].clientY - start.y

    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y)) {
      show(x < 0 ? index + 1 : index - 1)
    }
  }

  if (!image) {
    return null
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
      transition
      className="relative z-[75] transition-opacity duration-200 ease-out data-[closed]:opacity-0 motion-reduce:transition-none"
    >
      <DialogPanel
        className="fixed inset-0 bg-nigaar-cream"
        data-testid="image-viewer"
      >
        <DialogTitle className="sr-only" aria-live="polite">
          {`${title}, photo ${index + 1} of ${images.length}`}
        </DialogTitle>

        <div
          ref={frame}
          className={clx("flex h-full w-full overscroll-contain", {
            "no-scrollbar overflow-auto": zoom,
            "overflow-hidden": !zoom,
          })}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Image
            key={image.id}
            ref={photo}
            src={image.url}
            alt={`${title}, photo ${index + 1}`}
            width={1200}
            height={1600}
            loading="eager"
            draggable={false}
            onClick={handlePhotoClick}
            className={clx("m-auto h-auto w-auto shrink-0 select-none", {
              "max-w-none cursor-zoom-out": zoom,
              "max-h-full max-w-full cursor-zoom-in": !zoom,
            })}
            style={
              zoom ? { width: zoom.width, height: zoom.height } : undefined
            }
            data-testid="image-viewer-photo"
          />
        </div>

        <div className="absolute end-4 top-4 flex gap-x-2 small:end-6 small:top-6">
          <button
            type="button"
            onClick={() => toggleZoom()}
            aria-label={zoom ? "Zoom out" : "Zoom in"}
            className={BUTTON_CLASSES}
            data-testid="image-viewer-zoom"
          >
            {zoom ? <Minus /> : <Plus />}
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close photos"
            className={BUTTON_CLASSES}
            data-testid="image-viewer-close"
          >
            <XMark />
          </button>
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => show(index - 1)}
              // Unlike disabled, this keeps the keyboard focus in the viewer.
              aria-disabled={index === 0}
              aria-label="Previous photo"
              className={clx(
                BUTTON_CLASSES,
                "absolute bottom-4 start-4 small:bottom-auto small:start-6 small:top-1/2 small:-translate-y-1/2"
              )}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => show(index + 1)}
              aria-disabled={index === images.length - 1}
              aria-label="Next photo"
              className={clx(
                BUTTON_CLASSES,
                "absolute bottom-4 end-4 small:bottom-auto small:end-6 small:top-1/2 small:-translate-y-1/2"
              )}
            >
              <ArrowRight />
            </button>
            <div className="pointer-events-none absolute inset-x-20 bottom-4 flex h-12 items-center justify-center">
              <div className="pointer-events-auto flex bg-nigaar-cream/90 px-2">
                {images.map(({ id }, dot) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => show(dot)}
                    aria-label={`Photo ${dot + 1}`}
                    aria-current={dot === index}
                    className="group flex h-8 w-6 items-center justify-center focus-visible:outline-none"
                  >
                    <span
                      className={clx(
                        "h-2.5 w-2.5 rounded-circle border border-nigaar-ink transition-colors group-hover:bg-nigaar-ink group-focus-visible:ring-2 group-focus-visible:ring-nigaar-ink group-focus-visible:ring-offset-2",
                        dot === index && "bg-nigaar-ink"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </DialogPanel>
    </Dialog>
  )
}

export default ImageViewer
