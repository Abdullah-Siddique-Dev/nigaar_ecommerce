import { MedusaService } from "@medusajs/framework/utils"

import CustomerInterest from "./models/customer-interest"
import Interest from "./models/interest"

class InterestModuleService extends MedusaService({
  Interest,
  CustomerInterest,
}) {}

export default InterestModuleService
