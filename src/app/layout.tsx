import type { Metadata } from "next"
import localFont from "next/font/local"
import type { ReactNode } from "react"
import { site } from "@/config/site"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { AiChatbotWidget } from "@/components/widgets/AiChatbotWidget"
import {
  getBootstrapData,
  getFooterColumns,
  getMegaMenus,
} from "@/services/contentService"
import { withServiceMenu } from "@/services/serviceCategoryService"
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

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  const { navigation: bootstrapNavigation } = await getBootstrapData()
  // The Services mega menu comes from the live API when "service-menu" is in
  // LIVE_CONTENT; see src/services/serviceCategoryService.ts.
  const navigation = await withServiceMenu(bootstrapNavigation)
  return (
    <html lang="en" className={outfit.variable}>
      <body suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Navbar menus={getMegaMenus(navigation)} navigation={navigation} />
        {children}
        <Footer
          footer={navigation.footer}
          columns={getFooterColumns(navigation)}
        />
        <AiChatbotWidget />
      </body>
    </html>
  )
}
