'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/components/contexts/language-context'
import { isExternalUrl, newYearEve, type Language, type Localized } from '@/lib/seasonal/new-year'

const copy = {
  titleHighlight: { de: 'Jahresabschluss-Dinner', en: "New Year's Eve Dinner" },
  titleRest: { de: 'im Sanjis', en: "at Sanji's" },
  intro: {
    de: 'Gemeinsam das Jahr ausklingen lassen – mit Genuss, Wärme und besonderen Momenten.',
    en: "Let's see out the year together – with great food, warmth and special moments.",
  },
  fireworks: {
    de: 'Zum Mitternachtsschlag erwartet euch ein exklusives Feuerwerk – feiern wir gemeinsam den Beginn des neuen Jahres.',
    en: "At the stroke of midnight, an exclusive fireworks display awaits – let's welcome the new year together.",
  },
  cta: { de: 'Tisch für Silvester sichern', en: "Book your New Year's Eve table" },
} as const

const ctaClassName = [
  'relative group overflow-hidden rounded-sm',
  'bg-[#C5A059] text-black',
  'py-4 px-12',
  'font-bold uppercase tracking-[0.2em] text-sm',
  'shadow-[0_0_20px_rgba(197,160,89,0.3)]',
  'hover:shadow-[0_0_30px_rgba(197,160,89,0.5)]',
  'transition-all duration-300',
].join(' ')

function ReserveButton({ language }: { language: Language }) {
  const href = newYearEve.reservationUrl[language]
  const label = (
    <>
      <span className="relative z-10">{copy.cta[language]}</span>
      {/* Shine effect on hover */}
      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-white/30 skew-x-12 transition-transform duration-700 ease-in-out" />
    </>
  )

  if (isExternalUrl(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={ctaClassName}>
        {label}
      </a>
    )
  }

  return (
    <Link href={href} className={ctaClassName}>
      {label}
    </Link>
  )
}

type SeasonalImage = { src: string; width: number; height: number; alt: Localized }

/** Image framed with the golden glow used across the seasonal pages. */
function FramedImage({
  image,
  language,
  priority = false,
}: {
  image: SeasonalImage
  language: Language
  priority?: boolean
}) {
  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-b from-[#C5A059]/20 to-transparent blur-2xl opacity-50 rounded-[30px]" />
      <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/80 border border-[#C5A059]/20">
        <Image
          src={image.src}
          alt={image.alt[language]}
          width={image.width}
          height={image.height}
          sizes="(min-width: 1024px) 488px, (min-width: 768px) 50vw, 100vw"
          className="w-full h-auto object-cover"
          priority={priority}
        />
        {/* Soft fade into the black background */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050505] to-transparent opacity-20" />
      </div>
    </div>
  )
}

/** Presentational page body; exported separately so it can be rendered per language in tests. */
export function NewYearEveContent({ language }: { language: Language }) {
  return (
    <main className="min-h-screen bg-[#050505] text-[#C5A059] flex flex-col items-center pb-20">
      {/* === INTRO TEXT === */}
      <div className="text-center mt-32 mb-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <p className="text-xs uppercase tracking-[0.3em] text-[#C5A059]/80 mb-3">{newYearEve.date}</p>
        <h1 className="text-3xl md:text-5xl font-serif text-white mb-4">
          <span className="text-[#C5A059] italic">{copy.titleHighlight[language]}</span>{' '}
          {copy.titleRest[language]}
        </h1>
        <p className="text-[#C5A059] text-lg md:text-xl tracking-wide mb-4">{newYearEve.offer[language]}</p>
        <p className="text-gray-400 max-w-md mx-auto text-sm leading-relaxed">{copy.intro[language]}</p>
        <p className="text-gray-400 max-w-md mx-auto text-sm leading-relaxed mt-2">
          {copy.fireworks[language]}
        </p>
      </div>

      {/* === POSTER + MENU (side by side on desktop, stacked on mobile) === */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-10 px-4 mb-16 md:grid-cols-2 md:gap-8 animate-in fade-in zoom-in duration-1000 delay-100">
        <FramedImage image={newYearEve.poster} language={language} priority />
        <FramedImage image={newYearEve.menuImage} language={language} />
      </div>

      {/* === CALL TO ACTION === */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#050505]/80 backdrop-blur-md border-t border-[#C5A059]/20 flex justify-center z-40 animate-in slide-in-from-bottom-full duration-1000 delay-300">
        <ReserveButton language={language} />
      </div>

      {/* Spacer so the fixed button never covers content */}
      <div className="h-20" />
    </main>
  )
}

export default function NewYearEve() {
  const { language } = useLanguage()
  return <NewYearEveContent language={language} />
}
