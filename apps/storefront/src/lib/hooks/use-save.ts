import { useState, useTransition } from "react"

import type { SaveResult } from "@lib/data/customer"

const FAILED: SaveResult = {
  success: false,
  error: "We couldn't save this. Please try again.",
}

/**
 * Runs a save and keeps its answer. Forms use this instead of `action`, which
 * would empty the form when the save is refused.
 */
const useSave = () => {
  const [isSaving, startSaving] = useTransition()
  const [result, setResult] = useState<SaveResult | null>(null)

  const save = (action: () => Promise<SaveResult>, onSuccess?: () => void) =>
    startSaving(async () => {
      const answer = await action().catch(() => FAILED)

      setResult(answer)

      if (answer.success) {
        onSuccess?.()
      }
    })

  return { save, isSaving, result, setResult }
}

export default useSave
