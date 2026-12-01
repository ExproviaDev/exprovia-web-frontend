import "server-only"

import { cache } from "react"
import { z } from "zod"
import { anchors, pages } from "@/config/routes"
import { bootstrapMock } from "@/mocks/bootstrap.mock"
import type {
  BootstrapResponse,
  FeaturedService,
  MegaMenu,
} from "@/types/api.types"
import { apiClient } from "./apiClient"

const implementedLinks = new Set<string>([
  "/",
  ...Object.values(anchors),
  ...Object.values(pages),
])
const href = z
  .string()
  .refine(
    (path) => implementedLinks.has(path),
    "Expected a published route or homepage anchor",
  )
const image = z
  .string()
  .refine(
    (src) => /^\/(?!\/)|^https:\/\//.test(src),
    "Expected a local image or HTTPS URL",
  )
const link = z.object({ label: z.string(), href })
const navigationItem = link.extend({
  id: z.string(),
  description: z.string().optional(),
  icon: z.string().optional(),
  badge: z.string().optional(),
})
const tone = z.enum(["p", "s", "t"])
const group = z.enum(["services", "solutions"])
const menuCategory = z.object({
  id: z.string(),
  category_title: z.string(),
  items: z.array(navigationItem),
  menu: group.optional(),
  tone: tone.optional(),
  icon: z.string().optional(),
  href: href.optional(),
  view_all: link.optional(),
})
const menuFeature = z.object({
  href,
  image,
  alt: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  text: z.string(),
  cta: z.string(),
})
const footer = z.object({
  columns: z.array(z.object({ title: z.string(), links: z.array(link) })),
  consultation: link,
  chat: link,
  contacts: z.array(
    link.extend({ detail: z.string(), kind: z.enum(["calendar", "chat"]) }),
  ),
  rating: link,
})
const featuredService = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  features: z.array(z.string()),
  href,
  tone,
  visual: z
    .enum(["agents", "web", "commerce", "integration", "growth", "operations"])
    .optional(),
})

const bootstrapSchema = z.object({
  navigation: z.object({
    mega_menu: z.array(menuCategory),
    quick_links: z.array(navigationItem),
    menu_labels: z.partialRecord(group, z.string()).optional(),
    menu_features: z.partialRecord(group, menuFeature).optional(),
    menu_footers: z
      .partialRecord(group, z.object({ text: z.string(), link }))
      .optional(),
    header_actions: z.object({ consultation: link, chat: link }).optional(),
    footer: footer.optional(),
  }),
  homepage: z.object({
    hero_title: z.string(),
    hero_subtitle: z.string(),
    hero_stats: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        value: z.string(),
        description: z.string(),
      }),
    ),
    trusted_logos: z.array(
      z
        .object({
          id: z.string(),
          company_name: z.string(),
          logo_url: z.union([z.literal(""), image]),
          width: z.number().int().nonnegative(),
          height: z.number().int().nonnegative(),
        })
        .refine(
          (logo) => !logo.logo_url || (logo.width > 0 && logo.height > 0),
        ),
    ),
    featured_service_ids: z.array(z.string()),
    featured_services: z.array(featuredService).optional(),
    hero_actions: z
      .object({ consultation: link, secondary: link, reviews: link })
      .optional(),
    trust_label: z.string().optional(),
  }),
})

const serviceSummary = z.object({
  id: z.string(),
  title: z.string(),
  short_description: z.string(),
  features: z.array(z.string()),
})

export const getBootstrapData = cache(async (): Promise<BootstrapResponse> => {
  if (process.env.NEXT_PUBLIC_USE_MOCK !== "false") return bootstrapMock
  const data = await apiClient<unknown>("/bootstrap", { tags: ["bootstrap"] })
  const parsed = bootstrapSchema.safeParse(data)
  if (!parsed.success)
    throw new Error("Invalid bootstrap response", { cause: parsed.error })
  return parsed.data
})

export function getMegaMenus(
  navigation: BootstrapResponse["navigation"],
): MegaMenu[] {
  const menus: MegaMenu[] = [
    { id: "services", label: "Services", layout: "m6", columns: [] },
    { id: "solutions", label: "Solutions", layout: "m3", columns: [] },
  ]
  for (const menu of menus) {
    menu.label = navigation.menu_labels?.[menu.id] ?? menu.label
    menu.columns = navigation.mega_menu
      .filter((category) => (category.menu ?? "services") === menu.id)
      .map((category) => ({
        ...category,
        items: category.items.map((item) =>
          menu.id === "services" &&
          item.href === anchors.services &&
          item.label.trim().toLowerCase() === "ai chatbots"
            ? { ...item, href: pages.aiChatbots }
            : item,
        ),
      }))
    menu.feature = navigation.menu_features?.[menu.id]
    menu.footer = navigation.menu_footers?.[menu.id]
  }
  return menus.filter((menu) => menu.columns.length > 0)
}

export async function getFeaturedServices(
  homepage: BootstrapResponse["homepage"],
): Promise<FeaturedService[]> {
  if (homepage.featured_service_ids.length === 0) return []
  const inline = homepage.featured_services ?? []
  const cards = new Map(inline.map((card) => [card.id, card]))
  if (homepage.featured_service_ids.some((id) => !cards.has(id))) {
    const data = await apiClient<unknown>("/services", { tags: ["services"] })
    const parsed = z.array(serviceSummary).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid services response", { cause: parsed.error })
    for (const service of parsed.data) {
      if (cards.has(service.id)) continue
      cards.set(service.id, {
        id: service.id,
        title: service.title,
        description: service.short_description,
        features: service.features,
        href: anchors.services,
        tone: "p",
      })
    }
  }
  return homepage.featured_service_ids.map((id) => {
    const card = cards.get(id)
    if (!card) throw new Error(`Featured service missing from content: ${id}`)
    return card
  })
}

export function getFooterColumns(navigation: BootstrapResponse["navigation"]) {
  return (
    navigation.footer?.columns ?? [
      { title: "Explore", links: navigation.quick_links },
    ]
  )
}
