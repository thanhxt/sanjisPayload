'use client'

import { useContext } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/components/contexts/language-context'
import { MenuContext } from '@/components/contexts/menu-context'
import { HolidayHoursCard, HolidayHoursTrigger, useHolidayHoursNotice } from '@/components/newYear/holidayHoursNotice'
import { NewYearPopupDialog, NewYearTrigger, useNewYearPopup } from '@/components/newYear/newYearPopup'
import { SeasonalTriggerStack } from '@/components/newYear/seasonalTriggerStack'

/**
 * All seasonal pop-ups in one place, so they don't open on top of each other:
 * the New Year's Eve poster opens first; the holiday hours notice follows once
 * the poster is closed. Closed pop-ups collapse into icons at the bottom right.
 */
export default function SeasonalPopups() {
  const { language } = useLanguage()
  const { menuOpen } = useContext(MenuContext)
  const pathname = usePathname()
  const newYear = useNewYearPopup(pathname)
  const holiday = useHolidayHoursNotice({ autoOpen: newYear.isSettled })

  // Stay out of the way while the mobile menu overlay is open.
  if (menuOpen) return null

  const showTriggers = !newYear.isOpen && (newYear.isTriggerVisible || holiday.isTriggerVisible)

  return (
    <>
      {newYear.isOpen && <NewYearPopupDialog language={language} onClose={newYear.close} />}
      {holiday.isOpen && !newYear.isOpen && <HolidayHoursCard language={language} onDismiss={holiday.dismiss} />}
      {showTriggers && (
        <SeasonalTriggerStack>
          {newYear.isTriggerVisible && <NewYearTrigger language={language} onClick={newYear.open} />}
          {holiday.isTriggerVisible && <HolidayHoursTrigger language={language} onClick={holiday.open} />}
        </SeasonalTriggerStack>
      )}
    </>
  )
}
