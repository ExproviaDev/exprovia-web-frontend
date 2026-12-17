"use client"

import { useEffect } from "react"

export function HomeAnimation() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const main = document.getElementById("main")
    if (!main) return
    // process steps: the accent line under each step fills once in view
    const timelines = main.querySelectorAll(".steps")
    if (motion.matches || !("IntersectionObserver" in window)) {
      timelines.forEach((timeline) => timeline.classList.add("in"))
      return
    }
    const stepObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          stepObserver.unobserve(target)
          target.classList.add("in")
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    )
    timelines.forEach((timeline) => stepObserver.observe(timeline))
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
          // The first frame can be stamped before `start`: never count below 0.
          const progress = Math.min(Math.max((now - start) / 1400, 0), 1)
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
    // looping demos only tick while they are on screen and the tab is shown
    const onScreen = new WeakSet<Element>()
    const viewObserver = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) onScreen.add(target)
        else onScreen.delete(target)
      }
    })
    agents.forEach((agent) => viewObserver.observe(agent))
    const flow = steps[0]?.parentElement
    if (flow) viewObserver.observe(flow)

    agents.forEach((agent) => agent.classList.add("play"))
    const replay = window.setInterval(
      () =>
        agents.forEach((agent) => {
          if (document.hidden || !onScreen.has(agent)) return
          if (agent.contains(document.activeElement)) return
          agent.classList.remove("play")
          void (agent as HTMLElement).offsetWidth
          agent.classList.add("play")
        }),
      9000,
    )
    let active = steps.findIndex((step) => step.classList.contains("on"))
    const workflow = window.setInterval(() => {
      if (!flow || document.hidden || !onScreen.has(flow)) return
      steps[active]?.classList.remove("on")
      active = (active + 1) % steps.length
      steps[active].classList.add("on")
    }, 1800)
    return () => {
      stepObserver.disconnect()
      viewObserver.disconnect()
      countObserver.disconnect()
      counters.forEach((frame) => cancelAnimationFrame(frame))
      clearInterval(replay)
      clearInterval(workflow)
      agents.forEach((agent) => agent.classList.remove("play"))
    }
  }, [])
  return null
}
