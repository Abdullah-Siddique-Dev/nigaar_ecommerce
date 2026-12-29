import { model } from "@medusajs/framework/utils"

/** A product that a customer saved. `created_at` is added to every model. */
const Favorite = model
  .define("favorite", {
    id: model.id({ prefix: "fav" }).primaryKey(),
    customer_id: model.text(),
    product_id: model.text(),
  })
  .indexes([
    { on: ["customer_id", "product_id"], unique: true },
    { on: ["product_id"] },
  ])

export default Favorite
