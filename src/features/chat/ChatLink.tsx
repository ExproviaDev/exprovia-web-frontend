"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { anchors } from "@/config/routes"
import { openChatEvent } from "./assistant"

export function ChatLink({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <Link
      href={anchors.ai}
      className={className}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
          return
        event.preventDefault()
        window.dispatchEvent(new Event(openChatEvent))
      }}
    >
      {children}
    </Link>
  )
}
