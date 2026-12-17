import type { IconName } from "@/components/ui/iconNames"

/**
 * The technology Exprovia works with, in one place: the Technology section
 * (homepage and /company) shows every group, and the "Engineering first"
 * tile on /services picks a few tools from here by name.
 */

/** A tool: a brand logo in public/icons, or a line icon for a practice. */
export type Tool = {
  name: string
  /** File name in public/icons, without ".svg". */
  logo?: string
  /** A react-icons/lu name, for tools without a brand logo. */
  icon?: IconName
}

export type TechGroup = {
  id: string
  name: string
  description: string
  icon: IconName
  /** Accent colour of the card: --P purple, --T green, --S orange. */
  accent: "P" | "T" | "S"
  /** Which picture of the illustration sheet (3 × 2) the card shows. */
  art: { column: 0 | 1 | 2; row: 0 | 1 }
  tools: readonly Tool[]
}

export const techGroups = [
  {
    id: "ai",
    name: "AI and automation",
    description: "Models, agents and the platforms that run workflows.",
    icon: "LuBrainCircuit",
    accent: "T",
    art: { column: 0, row: 0 },
    tools: [
      { name: "OpenAI API", icon: "LuSparkles" },
      { name: "ChatGPT", icon: "LuMessageSquare" },
      { name: "Claude API", logo: "claude" },
      { name: "Gemini", logo: "googlegemini" },
      { name: "Llama", logo: "meta" },
      { name: "LangChain", logo: "langchain" },
      { name: "Hugging Face", logo: "huggingface" },
      { name: "MCP", logo: "modelcontextprotocol" },
      { name: "Vector databases", icon: "LuDatabaseZap" },
      { name: "n8n", logo: "n8n" },
      { name: "Make", logo: "make" },
      { name: "Zapier", logo: "zapier" },
    ],
  },
  {
    id: "web",
    name: "Web and design",
    description: "Front-end frameworks, CMS, commerce and design.",
    icon: "LuCodeXml",
    accent: "P",
    art: { column: 0, row: 1 },
    tools: [
      { name: "React", logo: "react" },
      { name: "Next.js", logo: "nextdotjs" },
      { name: "Angular", logo: "angular" },
      { name: "Vue.js", logo: "vuedotjs" },
      { name: "TypeScript", logo: "typescript" },
      { name: "JavaScript", logo: "javascript" },
      { name: "WordPress", logo: "wordpress" },
      { name: "WooCommerce", logo: "woocommerce" },
      { name: "Shopify", logo: "shopify" },
      { name: "Figma", logo: "figma" },
    ],
  },
  {
    id: "backend",
    name: "Back-end",
    description: "APIs, services and the business logic behind them.",
    icon: "LuServer",
    accent: "S",
    art: { column: 2, row: 0 },
    tools: [
      { name: "Node.js", logo: "nodedotjs" },
      { name: "Express.js", logo: "express" },
      { name: "NestJS", logo: "nestjs" },
      { name: "Python", logo: "python" },
      { name: "FastAPI", logo: "fastapi" },
      { name: "Django", logo: "django" },
      { name: "PHP", logo: "php" },
      { name: "Laravel", logo: "laravel" },
      { name: "Microservices", icon: "LuBoxes" },
    ],
  },
  {
    id: "data",
    name: "Databases",
    description: "Relational, document, cache and real-time data.",
    icon: "LuDatabase",
    accent: "P",
    art: { column: 1, row: 0 },
    tools: [
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "MySQL", logo: "mysql" },
      { name: "MongoDB", logo: "mongodb" },
      { name: "MS SQL Server", logo: "microsoftsqlserver" },
      { name: "Redis", logo: "redis" },
      { name: "Firebase", logo: "firebase" },
      { name: "Supabase", logo: "supabase" },
      { name: "Amazon Aurora", logo: "amazonwebservices" },
      { name: "DynamoDB", logo: "amazondynamodb" },
    ],
  },
  {
    id: "cloud",
    name: "Cloud and DevOps",
    description: "Hosting, containers and releases you can repeat.",
    icon: "LuCloud",
    accent: "T",
    art: { column: 1, row: 1 },
    tools: [
      { name: "AWS", logo: "amazonwebservices" },
      { name: "Google Cloud", logo: "googlecloud" },
      { name: "Azure", logo: "microsoftazure" },
      { name: "Vercel", logo: "vercel" },
      { name: "Docker", logo: "docker" },
      { name: "Kubernetes", logo: "kubernetes" },
      { name: "CI/CD", icon: "LuGitMerge" },
      { name: "Automated testing", icon: "LuFlaskConical" },
    ],
  },
  {
    id: "apps",
    name: "Mobile and desktop",
    description: "Native and cross-platform apps for phones and computers.",
    icon: "LuSmartphone",
    accent: "S",
    art: { column: 2, row: 1 },
    tools: [
      { name: "React Native", logo: "react" },
      { name: "Flutter", logo: "flutter" },
      { name: "Swift", logo: "swift" },
      { name: "Kotlin", logo: "kotlin" },
      { name: "Electron", logo: "electron" },
    ],
  },
] as const satisfies readonly TechGroup[]

const allTools = techGroups.flatMap(({ tools }): readonly Tool[] => tools)

/** Tools by name, for lists that show a few of them. */
export function toolsNamed(...names: string[]): Tool[] {
  return names.map(
    (name) => allTools.find((tool) => tool.name === name) ?? { name },
  )
}
