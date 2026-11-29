'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { needsRaisedTriggers } from '@/lib/seasonal/triggers'

/** Shared look of the small round "show again" icons. */
export const seasonalTriggerClassName = [
  'relative flex h-12 w-12 items-center justify-center rounded-full cursor-pointer',
  'border border-[#C5A059]/60 bg-[#0a0a0a]/90 text-[#C5A059] backdrop-blur-md',
  'shadow-xl shadow-black/60 transition-colors duration-300',
  'hover:bg-[#C5A059] hover:text-black',
  'animate-in fade-in zoom-in',
].join(' ')

/**
 * Bottom-right column for the seasonal pop-ups' icons. Sits above the
 * New Year's Eve reserve bar and the steaks page's scroll-to-top button.
 */
export function SeasonalTriggerStack({ children }: { children: ReactNode }) {
  const raised = needsRaisedTriggers(usePathname())

  return (
    <div
      data-testid="seasonal-triggers"
      data-raised={raised}
      className={`fixed right-4 z-[45] flex flex-col items-end gap-3 ${raised ? 'bottom-28' : 'bottom-4'}`}
    >
      {children}
    </div>
  )
}
