import { Table } from "@modules/common/components/ui"

const SkeletonCartItem = () => {
  return (
    <Table.Row className="w-full m-4">
      <Table.Cell className="!pl-0 w-16 small:w-24">
        <div className="flex w-12 h-12 small:w-24 small:h-24 bg-nigaar-stone animate-pulse" />
      </Table.Cell>
      <Table.Cell className="text-left">
        <div className="flex flex-col gap-y-2">
          <div className="w-32 h-4 bg-nigaar-stone animate-pulse" />
          <div className="w-24 h-4 bg-nigaar-stone animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="!pr-0 small:!pr-6">
        <div className="flex gap-2 items-center justify-end small:justify-start">
          <div className="w-6 h-8 bg-nigaar-stone animate-pulse" />
          <div className="w-14 h-10 bg-nigaar-stone animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="hidden small:table-cell">
        <div className="flex gap-2">
          <div className="w-12 h-6 bg-nigaar-stone animate-pulse" />
        </div>
      </Table.Cell>
      <Table.Cell className="!pr-0 text-right hidden small:table-cell">
        <div className="flex gap-2 justify-end">
          <div className="w-12 h-6 bg-nigaar-stone animate-pulse" />
        </div>
      </Table.Cell>
    </Table.Row>
  )
}

export default SkeletonCartItem
