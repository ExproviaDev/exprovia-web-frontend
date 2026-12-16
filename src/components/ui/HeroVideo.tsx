"use client"

import { useEffect, useRef, useState } from "react"

/**
 * A muted, looping video that plays inline while it is on screen. With
 * reduced motion it never starts by itself: it shows its poster and the
 * player controls. If the browser refuses to autoplay (Low Power Mode, for
 * example), the controls appear so it can still be played.
 */
export function HeroVideo({
  src,
  poster,
  label,
}: {
  src: string
  poster?: string
  label: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [controls, setControls] = useState(false)

  useEffect(() => {
    const element = video.current
    if (!element) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    function update() {
      if (!element) return
      setControls(motion.matches)
      // With reduced motion the visitor decides when it plays.
      if (motion.matches) return
      if (!visible || document.hidden) {
        element.pause()
        return
      }
      void element.play().catch(() => setControls(true))
    }
    function changeMotion() {
      if (motion.matches) element?.pause()
      update()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        update()
      },
      { threshold: 0.01 },
    )
    observer.observe(element)
    motion.addEventListener("change", changeMotion)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      motion.removeEventListener("change", changeMotion)
      document.removeEventListener("visibilitychange", update)
      element.pause()
    }
  }, [src])

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      preload="metadata"
      controls={controls}
    />
  )
}
