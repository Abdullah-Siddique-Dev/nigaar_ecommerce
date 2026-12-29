import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"

import { INTEREST_MODULE } from "../modules/interest"
import type InterestModuleService from "../modules/interest/service"

export type SetCustomerInterestsInput = {
  customer_id: string
  /** Everything the customer likes. What isn't in here is removed. */
  interest_ids: string[]
}

const validateInterestsStep = createStep(
  "validate-interests",
  async ({ interest_ids }: SetCustomerInterestsInput, { container }) => {
    if (!interest_ids.length) {
      return
    }

    const interests = await container
      .resolve<InterestModuleService>(INTEREST_MODULE)
      .listInterests({ id: interest_ids, is_active: true }, { take: null })
    const known = interests.map(({ id }) => id)
    const unknown = interest_ids.filter((id) => !known.includes(id))

    if (unknown.length) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Interests with ids: ${unknown.join(", ")} were not found`
      )
    }
  }
)

const addCustomerInterestsStep = createStep(
  "add-customer-interests",
  async (
    { customer_id, interest_ids }: SetCustomerInterestsInput,
    { container }
  ) => {
    const service = container.resolve<InterestModuleService>(INTEREST_MODULE)
    const saved = await service.listCustomerInterests(
      { customer_id },
      { take: null }
    )
    const savedIds = saved.map(({ interest_id }) => interest_id)
    const missing = [...new Set(interest_ids)].filter(
      (id) => !savedIds.includes(id)
    )

    if (!missing.length) {
      return new StepResponse<string[], string[]>([], [])
    }

    const added = await service.createCustomerInterests(
      missing.map((interest_id) => ({ customer_id, interest_id }))
    )
    const addedIds = added.map(({ id }) => id)

    return new StepResponse(addedIds, addedIds)
  },
  async (addedIds, { container }) => {
    if (!addedIds?.length) {
      return
    }

    await container
      .resolve<InterestModuleService>(INTEREST_MODULE)
      .deleteCustomerInterests(addedIds)
  }
)

const removeCustomerInterestsStep = createStep(
  "remove-customer-interests",
  async (
    { customer_id, interest_ids }: SetCustomerInterestsInput,
    { container }
  ) => {
    const service = container.resolve<InterestModuleService>(INTEREST_MODULE)
    const saved = await service.listCustomerInterests(
      { customer_id },
      { take: null }
    )
    const removed = saved
      .filter(({ interest_id }) => !interest_ids.includes(interest_id))
      .map(({ id, customer_id, interest_id, created_at }) => ({
        id,
        customer_id,
        interest_id,
        created_at,
      }))

    if (removed.length) {
      await service.deleteCustomerInterests(removed.map(({ id }) => id))
    }

    return new StepResponse(removed.length, removed)
  },
  async (removed, { container }) => {
    if (!removed?.length) {
      return
    }

    await container
      .resolve<InterestModuleService>(INTEREST_MODULE)
      .createCustomerInterests(removed)
  }
)

/**
 * Replaces a customer's whole list. Two saves of the same customer wait for
 * each other, otherwise both of their choices could end up in the list.
 */
export const setCustomerInterestsWorkflow = createWorkflow(
  "set-customer-interests",
  (input: SetCustomerInterestsInput) => {
    validateInterestsStep(input)

    const lockKey = transform(
      { input },
      ({ input }) => `customer-interests:${input.customer_id}`
    )

    acquireLockStep({ key: lockKey, timeout: 2, ttl: 10 })
    const added = addCustomerInterestsStep(input)
    const removedCount = removeCustomerInterestsStep(input)
    releaseLockStep({ key: lockKey })

    return new WorkflowResponse({ added, removedCount })
  }
)
