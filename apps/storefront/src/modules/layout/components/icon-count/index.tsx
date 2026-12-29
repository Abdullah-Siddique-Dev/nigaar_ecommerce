/**
 * The number on the corner of a header icon, for phones. Takes no width, so the
 * icons don't push the logo aside. Its parent needs to be `relative`.
 */
const IconCount = ({ count }: { count: number }) => {
  if (!count) {
    return null
  }

  return (
    <span
      className="absolute -end-2 -top-1.5 flex h-4 min-w-4 items-center justify-center bg-nigaar-ink px-1 text-[11px] font-medium leading-none tracking-normal text-white small:hidden"
      data-testid="icon-count"
    >
      {count}
    </span>
  )
}

export default IconCount
