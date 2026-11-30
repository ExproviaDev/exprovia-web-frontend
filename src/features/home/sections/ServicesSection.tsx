import Image from "next/image"
import Link from "next/link"
import { anchors } from "@/config/routes"
import { BackgroundVideo } from "@/components/media/BackgroundVideo"
import { media } from "@/data/media"

export function ServicesSection() {
  return (
    <section className={"sec s-svc"} id={"services"} aria-labelledby={"h-svc"}>
      <div className={"blob b-p"} />
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"What we build"}</span>
            <h2 id={"h-svc"}>
              {"Six ways we put AI to work in your business"}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "From a single chatbot to a full AI-ready platform — pick one pillar or combine them."
            }
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          <Link
            className={"svc glass c-p"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <BackgroundVideo media={media.agents} />
              <span className={"n"}>{"01"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Agents & Automation"}</h3>
              <p>
                {
                  "Chatbots, voice agents and multi-step workflows that answer customers, qualify leads, book meetings and follow up automatically. Every agent works from your own knowledge and tools, and hands over to a person whenever a decision really matters."
                }
              </p>
              <div className={"tags"}>
                <span>{"AI Chatbots"}</span>
                <span>{"Voice Agents"}</span>
                <span>{"Workflows"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
          <Link
            className={"svc glass c-s"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1531545514256-b1400bc00f31.jpg"}
                alt={"Team reviewing a website on a laptop"}
                loading={"lazy"}
              />
              <span className={"n"}>{"02"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Web & Product"}</h3>
              <p>
                {
                  "Fast, modern websites, web apps and SaaS MVPs designed with AI features from day one — smart search, personalised content and built-in assistants. We build on WordPress, Shopify or custom Next.js, depending on what fits your business."
                }
              </p>
              <div className={"tags"}>
                <span>{"AI Websites"}</span>
                <span>{"WordPress"}</span>
                <span>{"SaaS & MVP"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
          <Link
            className={"svc glass c-t"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1603201667230-bd139210db18.jpg"}
                alt={"Team collaborating on an online store"}
                loading={"lazy"}
              />
              <span className={"n"}>{"03"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Commerce"}</h3>
              <p>
                {
                  "WooCommerce and Shopify stores that help shoppers find the right product, recommend what to buy next and answer questions about orders and returns. The result is higher basket value and far fewer support tickets."
                }
              </p>
              <div className={"tags"}>
                <span>{"Shopping Assistant"}</span>
                <span>{"Smart Search"}</span>
                <span>{"Upsell"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
          <Link
            className={"svc glass c-p"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <BackgroundVideo media={media.documentService} />
              <span className={"n"}>{"04"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Integration & Data"}</h3>
              <p>
                {
                  "Connect large language models to your CRM, ERP, documents and databases securely. We build MCP servers, API integrations and document AI that turn scattered information into answers your team can act on."
                }
              </p>
              <div className={"tags"}>
                <span>{"LLM APIs"}</span>
                <span>{"MCP"}</span>
                <span>{"CRM & ERP"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
          <Link
            className={"svc glass c-s"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1522071820081-009f0129c71c.jpg"}
                alt={"Team discussing growth plans"}
                loading={"lazy"}
              />
              <span className={"n"}>{"05"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Growth & Search"}</h3>
              <p>
                {
                  "Get found in Google and in AI answers, then convert more of the visitors you get. We combine technical SEO, answer-engine optimisation, conversion design and AI lead scoring into one growth system."
                }
              </p>
              <div className={"tags"}>
                <span>{"SEO & AEO"}</span>
                <span>{"CRO"}</span>
                <span>{"Lead Scoring"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
          <Link
            className={"svc glass c-t"}
            data-reveal="fade"
            href={anchors.services}
          >
            <div className={"media"}>
              <BackgroundVideo media={media.strategy} />
              <span className={"n"}>{"06"}</span>
            </div>
            <div className={"svc-b"}>
              <h3>{"AI Strategy & Operations"}</h3>
              <p>
                {
                  "Start with a clear plan and keep improving after launch. Discovery workshops, security guardrails, monitoring and token-cost tuning make sure your AI systems stay accurate, safe and affordable over time."
                }
              </p>
              <div className={"tags"}>
                <span>{"Strategy"}</span>
                <span>{"Guardrails"}</span>
                <span>{"LLMOps"}</span>
              </div>
              <span className={"go"}>
                {"Explore "}
                <svg
                  width={"18"}
                  height={"18"}
                  viewBox={"0 0 24 24"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  aria-hidden={"true"}
                >
                  <path d={"M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
