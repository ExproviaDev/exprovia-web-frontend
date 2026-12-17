import type { Tool } from "@/content/technology"

/**
 * How each featured service category looks in the homepage Services stack:
 * its accent colours and the tech stack it lists. The name, text, points
 * and link come from the API (GET /service-categories?featured=true); a
 * category without an entry here uses `fallbackHomeService`.
 */
export type HomeServiceLook = {
  /** Accent, its soft tint and its deep shade (text on the tint). */
  accent: { main: string; soft: string; deep: string }
  tools: readonly Tool[]
}

export const homeServiceLooks: Readonly<Record<string, HomeServiceLook>> = {
  "web-application-development": {
    accent: { main: "#5b3df5", soft: "#ece9ff", deep: "#3a2ec4" },
    tools: [
      { name: "React", logo: "react" },
      { name: "Next.js", logo: "nextdotjs" },
      { name: "TypeScript", logo: "typescript" },
      { name: "Node.js", logo: "nodedotjs" },
      { name: "PostgreSQL", logo: "postgresql" },
    ],
  },
  "full-stack-development": {
    accent: { main: "#f2622e", soft: "#ffebe2", deep: "#a4380f" },
    tools: [
      { name: "React", logo: "react" },
      { name: "NestJS", logo: "nestjs" },
      { name: "MongoDB", logo: "mongodb" },
      { name: "Redis", logo: "redis" },
      { name: "Docker", logo: "docker" },
      { name: "AWS", logo: "amazonwebservices" },
    ],
  },
  "saas-development": {
    accent: { main: "#1e8fff", soft: "#e1f0ff", deep: "#0b5cb3" },
    tools: [
      { name: "Next.js", logo: "nextdotjs" },
      { name: "NestJS", logo: "nestjs" },
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "Stripe", logo: "stripe" },
      { name: "Redis", logo: "redis" },
      { name: "AWS", logo: "amazonwebservices" },
    ],
  },
  "mobile-app-development": {
    accent: { main: "#e0449b", soft: "#ffe6f2", deep: "#a01d68" },
    tools: [
      { name: "React Native", logo: "react" },
      { name: "Flutter", logo: "flutter" },
      { name: "Swift", logo: "swift" },
      { name: "Kotlin", logo: "kotlin" },
      { name: "Firebase", logo: "firebase" },
      { name: "Figma", logo: "figma" },
    ],
  },
  "desktop-application-development": {
    accent: { main: "#f0a000", soft: "#fff1cf", deep: "#7f5200" },
    tools: [
      { name: "Electron", logo: "electron" },
      { name: "Windows", icon: "LuMonitor" },
      { name: "macOS", icon: "LuLaptop" },
      { name: "Node.js", logo: "nodedotjs" },
      { name: "Python", logo: "python" },
    ],
  },
  "ai-agent-and-chatbot-development": {
    accent: { main: "#0fb77a", soft: "#daf6ea", deep: "#06694a" },
    tools: [
      { name: "OpenAI API", icon: "LuSparkles" },
      { name: "Claude", logo: "claude" },
      { name: "LangChain", logo: "langchain" },
      { name: "Python", logo: "python" },
      { name: "FastAPI", logo: "fastapi" },
      { name: "PostgreSQL", logo: "postgresql" },
    ],
  },
}

/** For a featured category added in the dashboard after this list. */
export const fallbackHomeService: HomeServiceLook = {
  accent: { main: "#5b3df5", soft: "#ece9ff", deep: "#3a2ec4" },
  tools: [],
}
