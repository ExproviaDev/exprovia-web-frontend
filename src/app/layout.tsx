import type { Metadata } from "next"
import localFont from "next/font/local"
import type { ReactNode } from "react"
import { site } from "@/config/site"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { ScrollReveal } from "@/components/ScrollReveal"
import { ChatWidget } from "@/features/chat/ChatWidget"
import "./globals.css"

const outfit = localFont({
  src: "../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: site.url,
  title: { default: site.title, template: "%s | " + site.name },
  description: site.description,
  robots: { index: site.indexable, follow: site.indexable },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <ChatWidget />
        <ScrollReveal />
      </body>
    </html>
  )
}
