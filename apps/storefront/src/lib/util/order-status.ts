import { HttpTypes } from "@medusajs/types"

const DELIVERY_STATUS: Partial<
  Record<HttpTypes.StoreOrder["fulfillment_status"], string>
> = {
  partially_fulfilled: "Being packed",
  fulfilled: "Packed",
  partially_shipped: "Partly on its way",
  shipped: "On its way",
  partially_delivered: "Partly delivered",
  delivered: "Delivered",
}

/** Where an order is, in the customer's words. */
export const getOrderStatus = ({
  status,
  fulfillment_status,
}: Pick<HttpTypes.StoreOrder, "status" | "fulfillment_status">): string =>
  status === "canceled"
    ? "Canceled"
    : DELIVERY_STATUS[fulfillment_status] ?? "Processing"
