"use client"

import { Plus } from "@medusajs/icons"
import { useOptimistic, useState } from "react"

import { Interest, saveInterests } from "@lib/data/customer"
import useSave from "@lib/hooks/use-save"
import InterestPhoto from "./interest-photo"
import InterestsDialog from "./interests-dialog"

const TILE_SIZES = "(max-width: 1023px) 33vw, 180px"

type InterestsProps = {
  /** `null` when the interests could not be loaded. */
  interests: Interest[] | null
  /** Keyed by interest id. */
  photos: Record<string, string>
}

const Interests = ({ interests, photos }: InterestsProps) => {
  const [isOpen, setIsOpen] = useState(false)
  // What is ticked in the dialog. Kept when a save is refused.
  const [draftIds, setDraftIds] = useState<string[]>([])
  // Shows a save at once and goes back by itself when it is refused.
  const [chosenIds, setChosenIds] = useOptimistic(
    (interests ?? []).flatMap(({ id, is_selected }) => (is_selected ? id : []))
  )
  const { save, result, setResult } = useSave()

  const closeDialog = () => {
    setIsOpen(false)
    setResult(null)
  }

  const openDialog = () => {
    setDraftIds(chosenIds)
    setResult(null)
    setIsOpen(true)
  }

  const handleSave = () => {
    closeDialog()
    save(() => {
      setChosenIds(draftIds)
      return saveInterests(draftIds)
    })
  }

  if (interests && !interests.length) {
    return null
  }

  const chosen = (interests ?? []).filter(({ id }) => chosenIds.includes(id))

  return (
    <section data-testid="interests">
      <div className="mb-3 flex items-end justify-between gap-x-6">
        <h2 className="section-title">Interests</h2>
        {!!chosen.length && (
          <button
            type="button"
            onClick={openDialog}
            aria-label="Edit interests"
            className="text-base underline-offset-4 hover:underline"
            data-testid="edit-interests-button"
          >
            Edit
          </button>
        )}
      </div>
      {!interests ? (
        <p className="text-base leading-6 text-ui-fg-subtle">
          We couldn&apos;t load your interests. Please reload the page.
        </p>
      ) : (
        <>
          <p className="mb-6 text-base leading-6 text-ui-fg-subtle">
            Tell us what you like to wear and we&apos;ll show it to you first.
          </p>
          <ul className="grid grid-cols-3 gap-x-4 gap-y-6 small:grid-cols-4 medium:grid-cols-6 medium:gap-x-6">
            {chosen.map(({ id, name }) => (
              <li key={id} data-testid="interest-tile">
                <InterestPhoto src={photos[id]} sizes={TILE_SIZES} />
                <span className="mt-3 block text-base leading-6">{name}</span>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={openDialog}
                className="group block w-full text-left"
                data-testid="add-interests-button"
              >
                <span className="flex aspect-[3/4] items-center justify-center border border-nigaar-stone transition-colors group-hover:border-nigaar-ink">
                  <Plus />
                </span>
                <span className="mt-3 block text-base leading-6">
                  Add interests
                </span>
              </button>
            </li>
          </ul>
          <InterestsDialog
            // Comes back with the message when a save is refused.
            isOpen={isOpen || result?.success === false}
            interests={interests}
            photos={photos}
            selectedIds={draftIds}
            onChange={setDraftIds}
            result={result}
            onSave={handleSave}
            onClose={closeDialog}
          />
        </>
      )}
    </section>
  )
}

export default Interests
