import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
} from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import { FormEvent } from "react"

import type { Interest, SaveResult } from "@lib/data/customer"
import { Button } from "@modules/common/components/ui"
import SaveMessage from "../account-settings/save-message"
import InterestPhoto from "./interest-photo"

const ALL = "All"

type InterestsDialogProps = {
  isOpen: boolean
  interests: Interest[]
  /** Keyed by interest id. */
  photos: Record<string, string>
  selectedIds: string[]
  onChange: (selectedIds: string[]) => void
  result: SaveResult | null
  onSave: () => void
  onClose: () => void
}

const InterestsDialog = ({
  isOpen,
  interests,
  photos,
  selectedIds,
  onChange,
  result,
  onSave,
  onClose,
}: InterestsDialogProps) => {
  const tabs = [ALL, ...new Set(interests.map(({ group }) => group))]

  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id]
    )

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave()
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      transition
      className="relative z-[75] font-menu text-nigaar-ink transition-opacity duration-200 ease-out data-[closed]:opacity-0 motion-reduce:transition-none"
    >
      <DialogBackdrop className="fixed inset-0 bg-nigaar-ink/50" />
      <div className="fixed inset-0 flex items-center justify-center small:p-6">
        {/* The same height on every tab. If it shrank, a click could land
            outside, which closes the dialog and loses the choices. */}
        <DialogPanel
          className="h-full w-full bg-nigaar-cream small:h-[min(720px,100%)] small:max-w-[760px]"
          data-testid="interests-dialog"
        >
          <form onSubmit={handleSubmit} className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-x-4 px-6 pt-5 small:px-8 small:pt-7">
              <DialogTitle className="section-title">
                Select your interests
              </DialogTitle>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-me-3 flex h-11 w-11 shrink-0 items-center justify-center hover:opacity-60"
                data-testid="close-interests-button"
              >
                <XMark />
              </button>
            </div>
            <TabGroup className="flex min-h-0 flex-1 flex-col">
              <TabList className="mx-6 mt-3 flex gap-x-6 border-b border-nigaar-stone small:mx-8 small:gap-x-10">
                {tabs.map((tab) => (
                  <Tab
                    key={tab}
                    className="-mb-px h-12 whitespace-nowrap border-b-2 border-transparent text-base text-ui-fg-subtle transition-colors hover:text-nigaar-ink data-[selected]:border-nigaar-ink data-[selected]:font-medium data-[selected]:text-nigaar-ink"
                  >
                    {tab}
                  </Tab>
                ))}
              </TabList>
              <TabPanels className="min-h-0 flex-1">
                {tabs.map((tab) => (
                  <TabPanel
                    key={tab}
                    className="h-full overflow-y-auto overflow-x-hidden overscroll-contain py-3 [scrollbar-color:theme(colors.nigaar.stone)_transparent] [scrollbar-width:thin]"
                  >
                    {/* As wide as the header and the footer, so the ticks line
                        up with them whether or not there is a scrollbar. */}
                    <ul className="ms-6 grid w-[calc(100vw-3rem)] small:ms-8 small:w-[696px] small:grid-cols-2 small:gap-x-12">
                      {interests
                        .filter(({ group }) => tab === ALL || tab === group)
                        .map(({ id, name }) => (
                          <li key={id}>
                            <label className="flex cursor-pointer items-center gap-x-4 py-2.5 text-base">
                              <span className="w-14 shrink-0">
                                <InterestPhoto src={photos[id]} sizes="56px" />
                              </span>
                              <span className="flex-1">{name}</span>
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(id)}
                                onChange={() => toggle(id)}
                                className="h-5 w-5 shrink-0 cursor-pointer accent-nigaar-ink"
                              />
                            </label>
                          </li>
                        ))}
                    </ul>
                  </TabPanel>
                ))}
              </TabPanels>
            </TabGroup>
            <div className="border-t border-nigaar-stone px-6 pb-5 small:px-8">
              <SaveMessage result={result} />
              <div className="mt-5 grid grid-cols-2 gap-x-3 small:flex small:justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  size="large"
                  className="!text-[13px]"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="large"
                  className="!text-[13px]"
                  data-testid="save-interests-button"
                >
                  Save
                </Button>
              </div>
            </div>
          </form>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

export default InterestsDialog
