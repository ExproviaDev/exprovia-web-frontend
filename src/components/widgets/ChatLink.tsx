"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { anchors } from "@/config/routes"
import { openChatEvent } from "@/services/chatService"

export function ChatLink({
  className,
  href = anchors.contact,
  children,
}: {
  className?: string
  href?: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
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
