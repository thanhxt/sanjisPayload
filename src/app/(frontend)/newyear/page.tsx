import NewYearEve from '@/components/newYear/newYearEve'
import { newYearEve } from '@/lib/seasonal/new-year'

const title = "Silvester Menü & Jahresabschluss | Sanji's – Steak, Grill & Bar München"
const description =
  "Feiern Sie Silvester bei Sanji's Kitchen in München: 3-Gänge-Menü für 119 € pro Person mit Crémant zur Begrüßung, Steaks nach Wahl und Feuerwerk um Mitternacht."

const shareImage = {
  url: newYearEve.poster.src,
  width: newYearEve.poster.width,
  height: newYearEve.poster.height,
  alt: newYearEve.poster.alt.de,
}

export const metadata = {
  title,
  description,
  alternates: {
    canonical: 'https://sanjiskitchen.de/newyear',
  },
  openGraph: {
    title,
    description,
    url: 'https://sanjiskitchen.de/newyear',
    type: 'website',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: "Silvester-Dinner mit Feuerwerk bei Sanji's in München – 3-Gänge-Menü für 119 € pro Person.",
    images: [shareImage.url],
  },
}

export default function NewYearPage() {
  return <NewYearEve />
}
