export type VideoMedia = { source: string; poster: string; label: string }

function video(file: string, label: string): VideoMedia {
  return {
    source: `/videos/home/${file}.mp4`,
    poster: `/posters/home/${file}.webp`,
    label,
  }
}

export const media = {
  hero: video(
    "cross_platform_real_animated_ui",
    "Animated dashboard and mobile app sharing a backend",
  ),
  agents: video(
    "ai_agent_automation_02",
    "AI agent qualifying an incoming lead",
  ),
  documentService: video(
    "ai_document_processing_04",
    "Automated document processing dashboard",
  ),
  strategy: video(
    "fullstack_web_lifecycle_smooth_english_web_720p60",
    "The path of a web request through a full-stack application",
  ),
  featuredWork: video(
    "ai_document_processing_04",
    "Invoice processing and review workflow",
  ),
  engineering: video(
    "ai_dashboard_showcase_01",
    "Application dashboard with operational metrics",
  ),
} as const
