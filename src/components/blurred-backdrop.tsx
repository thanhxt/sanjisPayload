import Image from 'next/image'

/** Photo behind the reservation and parking sections. */
export const BACKDROP_IMAGE = '/Sanjis_Julio-34.jpg'

/**
 * Blurred, darkened photo used as a section background. Both sections render
 * it with identical props, so the browser downloads it once and reuses it.
 *
 * It sits below the fold, so it loads lazily. `sizes` asks for half the
 * viewport width on purpose: at blur-sm and 40% opacity, a half-resolution
 * image looks the same and is a fraction of the bytes (on a retina laptop it
 * picks the 1920px file instead of the 3840px one).
 */
export default function BlurredBackdrop() {
  return (
    <div className="absolute inset-0 z-0">
      <Image
        src={BACKDROP_IMAGE}
        alt=""
        width={1920}
        height={1080}
        sizes="50vw"
        className="object-cover blur-sm opacity-40 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
    </div>
  )
}
