import React from "react"

import { IconProps } from "types/icon"

const Heart: React.FC<IconProps & { isFilled?: boolean }> = ({
  size = "24",
  color = "currentColor",
  isFilled = false,
  ...attributes
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? color : "none"}
      stroke={color}
      strokeWidth="1.75"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...attributes}
    >
      <path d="M12 20.25 4.3 12.6a4.9 4.9 0 0 1 0-6.95 4.95 4.95 0 0 1 7 0l.7.7.7-.7a4.95 4.95 0 0 1 7 0 4.9 4.9 0 0 1 0 6.95L12 20.25Z" />
    </svg>
  )
}

export default Heart
