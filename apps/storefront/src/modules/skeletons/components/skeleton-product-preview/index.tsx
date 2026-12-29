import { Container } from "@modules/common/components/ui"

const SkeletonProductPreview = () => {
  return (
    <div className="animate-pulse">
      <Container className="!p-0 !border-0 aspect-[3/4] w-full bg-nigaar-sand animate-pulse" />
      <div className="flex flex-col gap-y-1 text-base-regular mt-4">
        <div className="w-2/5 h-6 bg-nigaar-sand"></div>
        <div className="w-1/5 h-6 bg-nigaar-sand"></div>
      </div>
    </div>
  )
}

export default SkeletonProductPreview
