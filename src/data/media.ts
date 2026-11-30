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
    "Exprovia overview of AI-assisted product and engineering workflows",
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
