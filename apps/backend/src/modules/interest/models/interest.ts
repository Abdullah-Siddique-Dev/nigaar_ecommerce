import { model } from "@medusajs/framework/utils"

import CustomerInterest from "./customer-interest"

/** Something that customers can say they like, such as "Work" or "Linen". */
const Interest = model
  .define("interest", {
    id: model.id({ prefix: "int" }).primaryKey(),
    /** Fixed name for code and reports, `name` is what customers see. */
    code: model.text().unique(),
    name: model.text(),
    /** The tab that the interest is listed under. */
    group: model.text(),
    /** A product matches by a tag's value or by a category's handle. */
    match_by: model.enum(["tag", "category"]),
    match_value: model.text(),
    rank: model.number().default(0),
    is_active: model.boolean().default(true),
    customer_interests: model.hasMany(() => CustomerInterest, {
      mappedBy: "interest",
    }),
  })
  .cascades({ delete: ["customer_interests"] })

export default Interest
