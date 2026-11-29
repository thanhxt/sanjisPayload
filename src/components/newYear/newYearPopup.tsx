'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Sparkles, X } from 'lucide-react'
import { seasonalTriggerClassName } from '@/components/newYear/seasonalTriggerStack'
import { isExternalUrl, NEW_YEAR_PATH, newYearEve, type Language } from '@/lib/seasonal/new-year'
import {
  isNewYearPage,
  isNewYearPopupActive,
  newYearPopup,
  rememberNewYearPopupSeen,
  wasNewYearPopupSeen,
} from '@/lib/seasonal/new-year-popup'
import { getSessionStorage } from '@/lib/seasonal/session-flags'
import { AnalyticsEvent, trackEvent } from '@/lib/analytics'

const buttonClassName =
  'group relative inline-flex w-full items-center justify-center overflow-hidden rounded-sm border border-[#C5A059] px-4 py-3 text-[#C5A059] transition-colors duration-300 ease-out hover:text-black cursor-pointer'
const buttonFillClassName =
  'absolute inset-0 h-full w-full translate-y-full bg-[#C5A059] transition-transform duration-300 ease-out group-hover:translate-y-0'
const buttonTextClassName = 'relative whitespace-nowrap text-xs font-medium uppercase tracking-[0.15em]'

/** The poster pop-up. Escape, the backdrop, the X and the buttons all close it. */
export function NewYearPopupDialog({ language, onClose }: { language: Language; onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      trackEvent(AnalyticsEvent.newYearPopupDismissed, { via: 'escape' })
      onCloseRef.current()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const dismissVia = (via: 'close' | 'backdrop') => () => {
    trackEvent(AnalyticsEvent.newYearPopupDismissed, { via })
    onClose()
  }
  const followCta = (target: 'menu' | 'reserve') => () => {
    trackEvent(AnalyticsEvent.newYearPopupCta, { target })
    onClose()
  }

  const reservationUrl = newYearEve.reservationUrl[language]
  const reserveLabel = (
    <>
      <span className={buttonFillClassName} />
      <span className={buttonTextClassName}>{newYearPopup.reserveButton[language]}</span>
    </>
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="newyear-popup-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        data-testid="newyear-popup-backdrop"
        aria-hidden="true"
        onClick={dismissVia('backdrop')}
        className="absolute inset-0 bg-black/90 backdrop-blur-sm animate-in fade-in duration-500"
      />

      <div className="relative z-[10000] flex max-h-[calc(100dvh-2rem)] w-full max-w-[460px] flex-col overflow-y-auto rounded-sm border border-[#C5A059]/20 bg-[#0f0f0f] shadow-2xl animate-in fade-in zoom-in duration-300">
        <h2 id="newyear-popup-title" className="sr-only">
          {newYearPopup.title[language]}
        </h2>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={dismissVia('close')}
          aria-label={newYearPopup.close[language]}
          className="absolute right-2 top-2 z-20 rounded-full bg-black/40 p-2 text-white/80 backdrop-blur-sm transition-colors hover:bg-black/70 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <Image
          src={newYearEve.poster.src}
          alt={newYearEve.poster.alt[language]}
          width={newYearEve.poster.width}
          height={newYearEve.poster.height}
          sizes="(min-width: 500px) 460px, 100vw"
          className="block h-auto w-full"
          priority
        />

        <div className="border-t border-[#2a2a2a] bg-[#0f0f0f] px-6 py-6 text-center">
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link href={NEW_YEAR_PATH} onClick={followCta('menu')} className={buttonClassName}>
              <span className={buttonFillClassName} />
              <span className={buttonTextClassName}>{newYearPopup.menuButton[language]}</span>
            </Link>

            {isExternalUrl(reservationUrl) ? (
              <a
                href={reservationUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={followCta('reserve')}
                className={buttonClassName}
              >
                {reserveLabel}
              </a>
            ) : (
              <Link href={reservationUrl} onClick={followCta('reserve')} className={buttonClassName}>
                {reserveLabel}
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={dismissVia('close')}
            className="mt-5 text-[10px] uppercase tracking-widest text-gray-500 transition-colors hover:text-gray-300"
          >
            {newYearPopup.close[language]}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Small bottom-right icon that shows the poster pop-up again. */
export function NewYearTrigger({ language, onClick }: { language: Language; onClick: () => void }) {
  const label = newYearPopup.reopen[language]
  return (
    <button type="button" onClick={onClick} className={seasonalTriggerClassName} aria-label={label} title={label}>
      <Sparkles className="h-5 w-5" aria-hidden="true" />
      <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C5A059]" aria-hidden="true" />
    </button>
  )
}

type Phase = 'pending' | 'open' | 'collapsed' | 'off'

/**
 * Pop-up state. On arrival it opens after a short delay (once per session,
 * not on the New Year page itself); after closing it collapses into the icon.
 * `isSettled` turns true once it is closed or won't open, so other pop-ups can wait for it.
 */
export function useNewYearPopup(pathname: string | null) {
  const [phase, setPhase] = useState<Phase>('pending')
  const pathnameRef = useRef(pathname)

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    if (!isNewYearPopupActive()) {
      setPhase('off')
      return
    }
    const storage = getSessionStorage()
    if (wasNewYearPopupSeen(storage) || isNewYearPage(pathnameRef.current)) {
      rememberNewYearPopupSeen(storage)
      setPhase('collapsed')
      return
    }
    const timer = setTimeout(() => {
      // The visitor may have navigated to the New Year page in the meantime.
      if (isNewYearPage(pathnameRef.current)) {
        rememberNewYearPopupSeen(getSessionStorage())
        setPhase('collapsed')
      } else {
        setPhase('open')
        trackEvent(AnalyticsEvent.newYearPopupShown, { trigger: 'auto' })
      }
    }, newYearPopup.showDelayMs)
    return () => clearTimeout(timer)
  }, [])

  return {
    isOpen: phase === 'open',
    isSettled: phase === 'collapsed' || phase === 'off',
    isTriggerVisible: phase === 'collapsed' && !isNewYearPage(pathname),
    open: () => {
      setPhase('open')
      trackEvent(AnalyticsEvent.newYearPopupShown, { trigger: 'reopen' })
    },
    close: () => {
      setPhase('collapsed')
      rememberNewYearPopupSeen(getSessionStorage())
    },
  }
}
