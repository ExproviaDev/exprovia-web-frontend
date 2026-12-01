import type { Metadata } from "next"
import { ChatbotPreview } from "@/components/widgets/ChatbotPreview"
import { site } from "@/config/site"
import { aiChatbots } from "@/data/ai-chatbots"
import { ServiceDetailPage } from "@/features/services/ServiceDetailPage"

const canonical = site.url ? new URL(aiChatbots.path, site.url).href : undefined

export const metadata: Metadata = {
  title: aiChatbots.title,
  description: aiChatbots.description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: aiChatbots.title + " | Exprovia",
    description: aiChatbots.description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: aiChatbots.title + " | Exprovia",
    description: aiChatbots.description,
  },
}

export default function AiChatbotsPage() {
  return (
    <ServiceDetailPage
      service={aiChatbots}
      demo={<ChatbotPreview scenarios={aiChatbots.scenarios} />}
    />
  )
}
