import Image from "next/image"
import styles from "./TechnologyStackSection.module.css"

const categories = [
  {
    name: "AI models",
    description: "Models for reasoning, content and code.",
    icon: "M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
    tools: [
      ["OpenAI"],
      ["Claude", "anthropic"],
      ["Gemini", "googlegemini"],
      ["Llama", "meta"],
    ],
  },
  {
    name: "AI frameworks",
    description: "Libraries for building and scaling AI applications.",
    icon: "m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16",
    tools: [
      ["LangChain", "langchain"],
      ["Python", "python"],
      ["Hugging Face", "huggingface"],
      ["MCP", "modelcontextprotocol"],
    ],
  },
  {
    name: "Automation",
    description: "Platforms that connect systems and run workflows.",
    icon: "m13 2-9 12h7l-1 8 10-12h-7l1-8Z",
    tools: [
      ["n8n", "n8n"],
      ["Make", "make"],
      ["Zapier", "zapier"],
    ],
  },
  {
    name: "Web",
    description: "Frameworks and platforms for websites and web apps.",
    icon: "m3 5 9-3 9 3v11l-9 4-9-4V5Zm0 0 9 4 9-4m-9 4v11",
    tools: [
      ["Next.js", "nextdotjs"],
      ["NestJS", "nestjs"],
      ["React", "react"],
      ["WordPress", "wordpress"],
      ["WooCommerce", "woocommerce"],
      ["Shopify", "shopify"],
    ],
  },
  {
    name: "Data and cloud",
    description: "Databases, hosting and infrastructure.",
    icon: "M6 18h12a4 4 0 0 0 .2-8 6 6 0 0 0-11.6 1A3.5 3.5 0 0 0 6 18Z",
    tools: [
      ["PostgreSQL", "postgresql"],
      ["MongoDB", "mongodb"],
      ["Google Cloud", "googlecloud"],
      ["Vercel", "vercel"],
      ["Docker", "docker"],
    ],
  },
] as const

export function TechnologyStackSection() {
  return (
    <section className="sec s-stack" aria-labelledby="h-stack">
      <div className="blob b-p" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Technology</span>
            <h2 id="h-stack">The technology behind our work</h2>
          </div>
          <p className="lede">
            We select tools for each project based on performance, cost and data
            privacy, never by habit.
          </p>
        </div>
        <div className={styles.grid} data-reveal-group>
          {categories.map(({ name, description, icon, tools }) => (
            <article className={styles.card} key={name} data-reveal="fade">
              <div className={styles.heading}>
                <span className={styles.icon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={icon} />
                  </svg>
                </span>
                <div>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
              </div>
              <div className={styles.illustration} aria-hidden="true" />
              <ul className={styles.chips}>
                {tools.map(([label, logo]) => (
                  <li className={styles.chip} key={label}>
                    {logo && (
                      <Image
                        src={`/icons/${logo}.svg`}
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                      />
                    )}
                    {label}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
