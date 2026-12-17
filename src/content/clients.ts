import type { TrustedLogo } from "@/types/api.types"

/**
 * Client logos for the homepage trust row, from the websites in the
 * Exprovia projects list. Each file in public/images/clients is trimmed to
 * the logo, on a transparent background, 160px tall at most; width and
 * height are the file's own, and TrustSection sizes every logo to a
 * similar visual weight from them.
 */
const clients = [
  { id: "truqen", company_name: "Truqen", width: 613, height: 160 },
  {
    id: "livingston-junk-pros",
    company_name: "Livingston Junk Pros",
    width: 480,
    height: 152,
  },
  {
    id: "shah-private-wealth",
    company_name: "Shah Private Wealth",
    width: 720,
    height: 42,
  },
  { id: "gerford-ai", company_name: "Gerford AI", width: 294, height: 160 },
  {
    id: "chou-niang",
    company_name: "Chou Niang Fermented Rice",
    width: 720,
    height: 132,
  },
  {
    id: "glover-sports",
    company_name: "Glover Sports",
    width: 332,
    height: 160,
  },
  {
    id: "protection-prosperity",
    company_name: "Protection & Prosperity Financial Services",
    width: 544,
    height: 160,
  },
  {
    id: "blue-mountain-pro-wash",
    company_name: "Blue Mountain Pro Wash",
    width: 165,
    height: 160,
  },
  { id: "tonn-digital", company_name: "Tonn Digital", width: 445, height: 160 },
  {
    id: "arzoo-naqvi",
    company_name: "Arzoo Naqvi, Baird & Warner",
    width: 720,
    height: 142,
  },
  { id: "goalsquare", company_name: "Goalsquare", width: 256, height: 102 },
  { id: "viaplush", company_name: "Viaplush", width: 208, height: 160 },
  {
    id: "ads-in-hotels",
    company_name: "Ads in Hotels",
    width: 720,
    height: 154,
  },
  {
    id: "livingston-pro-seal",
    company_name: "Livingston Pro Seal",
    width: 161,
    height: 160,
  },
  {
    id: "ai-business-conference",
    company_name: "AI & Business Conference",
    width: 434,
    height: 160,
  },
  {
    id: "villa-al-diwan",
    company_name: "Villa Al Diwan",
    width: 720,
    height: 96,
  },
  {
    id: "vote-like-hell",
    company_name: "Vote Like Hell",
    width: 234,
    height: 160,
  },
  { id: "one-com", company_name: "one.com", width: 720, height: 102 },
  {
    id: "clear-progress-aba",
    company_name: "Clear Progress ABA",
    width: 196,
    height: 160,
  },
  {
    id: "livingston-property-pros",
    company_name: "Livingston Property Pros",
    width: 168,
    height: 160,
  },
  { id: "start", company_name: "Start", width: 260, height: 160 },
  {
    id: "ramirez-imports",
    company_name: "Ramirez Imports",
    width: 199,
    height: 160,
  },
  {
    id: "moissanite-engagement-rings",
    company_name: "Moissanite Engagement Rings",
    width: 720,
    height: 118,
  },
  {
    id: "livingston-pro-wash",
    company_name: "Livingston Pro Wash",
    width: 154,
    height: 160,
  },
] as const satisfies readonly Omit<TrustedLogo, "logo_url">[]

export const clientLogos: TrustedLogo[] = clients.map((client) => ({
  ...client,
  logo_url: `/images/clients/${client.id}.webp`,
}))
