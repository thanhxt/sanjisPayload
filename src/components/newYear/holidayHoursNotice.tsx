'use client'

import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarClock, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useLanguage } from '@/components/contexts/language-context'
import { MenuContext } from '@/components/contexts/menu-context'
import { SeasonalTriggerStack, seasonalTriggerClassName } from '@/components/newYear/seasonalTriggerStack'
import {
  describeHolidayDay,
  holidayHours,
  isHolidayNoticeActive,
  rememberHolidayNoticeDismissed,
  wasHolidayNoticeDismissed,
} from '@/lib/seasonal/holiday-hours'
import { getSessionStorage } from '@/lib/seasonal/session-flags'
import { NEW_YEAR_PATH, type Language } from '@/lib/seasonal/new-year'

/** Presentational card; exported separately so it can be rendered per language in tests. */
export function HolidayHoursCard({
  language,
  onDismiss,
}: {
  language: Language
  onDismiss: () => void
}) {
  const lastIndex = holidayHours.days.length - 1

  return (
    <div className="fixed top-24 left-4 z-[45] w-[calc(100%-2rem)] max-w-sm animate-in slide-in-from-top-5 fade-in duration-500">
      {/* role="status": announce politely instead of interrupting like role="alert" */}
      <Alert
        role="status"
        className="bg-[#0f0f0f]/95 border-[#C5A059] text-white shadow-xl shadow-black/50 backdrop-blur-md relative pr-8"
      >
        <CalendarClock className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
        <AlertTitle className="text-[#C5A059] mb-3 font-semibold tracking-wider uppercase text-sm">
          {holidayHours.title[language]}
        </AlertTitle>
        <AlertDescription className="text-gray-200 text-sm space-y-1.5 font-light w-full">
          {holidayHours.days.map((day, index) => (
            <div
              key={day.label}
              className={`flex justify-between items-center gap-4 w-full ${index < lastIndex ? 'border-b border-white/10 pb-1' : ''}`}
            >
              <span>{day.label}</span>
              <span
                className={`${day.status === 'open' ? 'text-green-400' : 'text-red-400'} font-medium tracking-wide text-xs uppercase text-right`}
              >
                {describeHolidayDay(day, language)}
              </span>
            </div>
          ))}
          <div className="pt-2 w-full text-center space-y-1">
            <p className="text-xs text-[#C5A059]/80 italic">{holidayHours.greeting[language]}</p>
            <Link
              href={NEW_YEAR_PATH}
              onClick={onDismiss}
              className="inline-block text-xs text-[#C5A059] underline-offset-4 hover:underline"
            >
              {holidayHours.newYearLink[language]} →
            </Link>
          </div>
        </AlertDescription>
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          aria-label={holidayHours.close[language]}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </Alert>
    </div>
  )
}

/** Small bottom-right icon that shows the notice again after it was closed. */
export function HolidayHoursTrigger({ language, onClick }: { language: Language; onClick: () => void }) {
  const label = holidayHours.reopen[language]
  return (
    <button type="button" onClick={onClick} className={seasonalTriggerClassName} aria-label={label} title={label}>
      <CalendarClock className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}

/**
 * Notice state: opens by itself once per session (after a short delay, and only
 * once `autoOpen` is true), then collapses into the small icon, which reopens it.
 */
export function useHolidayHoursNotice({ autoOpen = true }: { autoOpen?: boolean } = {}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    if (!isHolidayNoticeActive()) return
    if (wasHolidayNoticeDismissed(getSessionStorage())) {
      setIsCollapsed(true)
      return
    }
    if (!autoOpen) return
    const timer = setTimeout(() => setIsOpen(true), holidayHours.showDelayMs)
    return () => clearTimeout(timer)
  }, [autoOpen])

  return {
    isOpen,
    isTriggerVisible: isCollapsed && !isOpen,
    open: () => setIsOpen(true),
    dismiss: () => {
      setIsOpen(false)
      setIsCollapsed(true)
      rememberHolidayNoticeDismissed(getSessionStorage())
    },
  }
}

export default function HolidayHoursNotice() {
  const { language } = useLanguage()
  const { menuOpen } = useContext(MenuContext)
  const notice = useHolidayHoursNotice()

  // Stay out of the way while the mobile menu overlay is open.
  if (menuOpen) return null

  return (
    <>
      {notice.isOpen && <HolidayHoursCard language={language} onDismiss={notice.dismiss} />}
      {notice.isTriggerVisible && (
        <SeasonalTriggerStack>
          <HolidayHoursTrigger language={language} onClick={notice.open} />
        </SeasonalTriggerStack>
      )}
    </>
  )
}
