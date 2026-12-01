"use client"

import { useEffect, useRef, useState } from "react"
import type { VideoMedia } from "@/config/media"

export function BackgroundVideo({ media }: { media: VideoMedia }) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = video.current
    if (!element || failed) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    function update() {
      if (!element) return
      if (!visible || motion.matches || document.hidden) {
        element.pause()
        return
      }
      if (!element.getAttribute("src")) element.src = media.source
      void element.play().catch(() => {})
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        update()
      },
      { threshold: 0.01 },
    )
    observer.observe(element)
    motion.addEventListener("change", update)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      motion.removeEventListener("change", update)
      document.removeEventListener("visibilitychange", update)
      element.pause()
    }
  }, [media.source, failed])

  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      preload="none"
      poster={media.poster}
      aria-label={media.label || undefined}
      aria-hidden={media.label ? undefined : true}
      onEnded={(event) => {
        // `loop` can stall at the end in some browsers; restart explicitly
        const element = event.currentTarget
        element.currentTime = 0
        void element.play().catch(() => {})
      }}
      onError={() => {
        video.current?.removeAttribute("src")
        video.current?.load()
        setFailed(true)
      }}
    />
  )
}
