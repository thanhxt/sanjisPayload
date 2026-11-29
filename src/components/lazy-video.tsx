'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

type LazyVideoProps = {
  src: string
  className?: string
  style?: CSSProperties
  /** How far outside the viewport the video starts loading. */
  rootMargin?: string
}

/**
 * Muted, looping background video that downloads nothing until it scrolls near
 * the viewport, and pauses while it is out of view. Keeps below-the-fold videos
 * off the initial page load (and off the connection the hero needs).
 */
export default function LazyVideo({ src, className, style, rootMargin = '200px' }: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true)
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting) setShouldLoad(true)
      },
      { rootMargin },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [rootMargin])

  useEffect(() => {
    const video = ref.current
    if (!video || !shouldLoad) return

    if (inView) {
      video.play()?.catch(() => {
        // Autoplay can be blocked (e.g. iOS Low Power Mode); the loop is decorative.
      })
    } else {
      video.pause()
    }
  }, [shouldLoad, inView])

  return (
    <video
      ref={ref}
      src={shouldLoad ? src : undefined}
      preload="none"
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      controls={false}
      className={className}
      style={style}
    />
  )
}
