"use client"

import { useEffect } from "react"

export function HomeAnimation() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (motion.matches || !("IntersectionObserver" in window)) return
    const main = document.getElementById("main")
    if (!main) return
    const agents = main.querySelectorAll(".agent")
    const steps = [...main.querySelectorAll(".fstep")]
    const counters = new Set<number>()
    const countObserver = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        countObserver.unobserve(target)
        const total = Number((target as HTMLElement).dataset.to)
        const start = performance.now()
        let frame: number
        function tick(now: number) {
          counters.delete(frame)
          const progress = Math.min((now - start) / 1400, 1)
          target.textContent = String(
            Math.round(total * (1 - (1 - progress) ** 3)),
          )
          if (progress < 1) schedule()
        }
        function schedule() {
          frame = requestAnimationFrame(tick)
          counters.add(frame)
        }
        schedule()
      }
    })
    main
      .querySelectorAll(".count[data-to]")
      .forEach((counter) => countObserver.observe(counter))
    agents.forEach((agent) => agent.classList.add("play"))
    const replay = window.setInterval(
      () =>
        agents.forEach((agent) => {
          if (agent.contains(document.activeElement)) return
          agent.classList.remove("play")
          void (agent as HTMLElement).offsetWidth
          agent.classList.add("play")
        }),
      9000,
    )
    let active = steps.findIndex((step) => step.classList.contains("on"))
    const workflow = window.setInterval(() => {
      if (!steps.length) return
      steps[active]?.classList.remove("on")
      active = (active + 1) % steps.length
      steps[active].classList.add("on")
    }, 1800)
    return () => {
      countObserver.disconnect()
      counters.forEach((frame) => cancelAnimationFrame(frame))
      clearInterval(replay)
      clearInterval(workflow)
      agents.forEach((agent) => agent.classList.remove("play"))
    }
  }, [])
  return null
}
