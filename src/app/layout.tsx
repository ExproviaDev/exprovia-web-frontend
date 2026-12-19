import type { Metadata } from "next"
import localFont from "next/font/local"
import { connection } from "next/server"
import type { ReactNode } from "react"
import { site } from "@/config/site"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { AiChatbotWidget } from "@/components/widgets/AiChatbotWidget"
import { SmoothScroll } from "@/components/ui/SmoothScroll"
import { footerRating } from "@/content/site"
import {
  getBootstrapData,
  getFooterColumns,
  getMegaMenus,
  getReviewSummary,
} from "@/services/contentService"
import { isApiConfigured } from "@/services/apiClient"
import { withServiceMenu } from "@/services/serviceCategoryService"
import { withSolutionMenu } from "@/services/solutionMenuService"
import "./globals.css"

const outfit = localFont({
  src: "../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
})

/** Body text. Headings stay in Outfit. */
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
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
  // A build without SITE_API_KEY (CI, or a machine without .env.local) cannot
  // read the API. Instead of prerendering pages without the menus and
  // Insights, render them on request with the running server's settings.
  // Builds with the key are prerendered as before.
  if (!isApiConfigured()) await connection()
  const { navigation: bootstrapNavigation } = await getBootstrapData()
  // The Services and Solutions mega menus always come from the API; see
  // src/services/serviceCategoryService.ts and solutionMenuService.ts.
  const [navigation, summary] = await Promise.all([
    withServiceMenu(bootstrapNavigation).then(withSolutionMenu),
    getReviewSummary(),
  ])
  // The footer's Services and Industries links and its rating come from the
  // API too.
  const columns = await getFooterColumns(navigation)
  const footer = navigation.footer && {
    ...navigation.footer,
    rating: footerRating(summary),
  }
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Navbar menus={getMegaMenus(navigation)} navigation={navigation} />
        {children}
        <Footer footer={footer} columns={columns} />
        <AiChatbotWidget />
        <SmoothScroll />
      </body>
    </html>
  )
}
