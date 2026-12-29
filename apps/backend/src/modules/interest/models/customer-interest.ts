import { model } from "@medusajs/framework/utils"

import Interest from "./interest"

/** An interest that a customer chose. */
const CustomerInterest = model
  .define("customer_interest", {
    id: model.id({ prefix: "cusint" }).primaryKey(),
    customer_id: model.text(),
    interest: model.belongsTo(() => Interest, {
      mappedBy: "customer_interests",
    }),
  })
  .indexes([{ on: ["customer_id", "interest_id"], unique: true }])

export default CustomerInterest
