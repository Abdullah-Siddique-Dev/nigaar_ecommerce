import type { SaveResult } from "@lib/data/customer"

type SaveMessageProps = {
  result: SaveResult | null
  /** Shown after a save that worked. */
  success?: string
}

const SaveMessage = ({ result, success }: SaveMessageProps) => (
  <div role="status" data-testid="save-message">
    {result && (result.error || success) && (
      <p
        className={`mt-5 text-base leading-6 ${
          result.success ? "text-nigaar-ink" : "text-red-700"
        }`}
      >
        {result.success ? success : result.error}
      </p>
    )}
  </div>
)

export default SaveMessage
