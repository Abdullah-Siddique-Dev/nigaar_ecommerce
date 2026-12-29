import Image from "next/image"

type InterestPhotoProps = {
  src?: string
  sizes: string
}

/** Decoration only, the interest's name is always next to it. */
const InterestPhoto = ({ src, sizes }: InterestPhotoProps) => (
  <span className="relative block aspect-[3/4] w-full overflow-hidden bg-nigaar-sand">
    {src && (
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        quality={50}
        className="object-cover"
      />
    )}
  </span>
)

export default InterestPhoto
