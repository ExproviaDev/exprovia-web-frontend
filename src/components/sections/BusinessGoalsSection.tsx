import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"

const goals = [
  {
    slug: "lead-generation",
    image: "/images/home/photo-1603195827187-459ab02554a0.jpg",
    title: "Generate & qualify more leads",
    description:
      "AI chat and voice agents reply in seconds, day or night. They ask the right questions, score each lead and book qualified buyers straight into your calendar, so your sales team only talks to people ready to buy.",
  },
  {
    slug: "automate-customer-support",
    image: "/images/home/photo-1522071901873-411886a10004.jpg",
    title: "Automate customer support",
    description:
      "An assistant trained on your own policies, products and past tickets answers routine questions across chat, email and WhatsApp. Complex cases go to your team with a full summary, so nobody has to ask twice.",
  },
  {
    slug: "cut-manual-work",
    image: "/images/home/photo-1551434678-e076c223a692.jpg",
    title: "Cut manual work & admin",
    description:
      "Invoices, forms, contracts and approvals are read, checked and entered automatically. Your team reviews exceptions instead of retyping data, and every step leaves a clear audit trail.",
  },
  {
    slug: "grow-online-sales",
    image: "/images/home/photo-1531545514256-b1400bc00f31.jpg",
    title: "Grow online sales",
    description:
      "Smarter product search, personalised recommendations and timely follow-ups turn more visitors into buyers. We measure every change, so you see which improvements actually move revenue.",
  },
  {
    slug: "launch-ai-product",
    image: "/images/home/photo-1629904869392-ae2a682d4d01.jpg",
    title: "Launch an AI product or MVP",
    description:
      "Have an idea for an AI-powered product? We take it from workshop to a working MVP that real users can try, with clean architecture that can grow into a full platform.",
  },
  {
    slug: "modernize-legacy-systems",
    image: "/images/home/photo-1556761175-b413da4baf72.jpg",
    title: "Modernize legacy systems",
    description:
      "Move slow, hard-to-change software onto a modern, AI-ready stack without stopping the business. We migrate in safe steps, keep your data intact and add AI where it adds real value.",
  },
]

export function BusinessGoalsSection() {
  return (
    <section className="sec s-goal" id="goals" aria-labelledby="h-goal">
      <div className="blob b-s" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Solutions by goal</span>
            <h2 id="h-goal">Start with what you want to change</h2>
          </div>
          <p className="lede">
            Pick the outcome. We pick the right mix of agents, automation and
            software.
          </p>
        </div>
        <div className="g3" data-reveal-group>
          {goals.map(({ slug, image, title, description }) => (
            <Link
              className="goal glass"
              href={paths.solution(slug)}
              key={title}
              data-reveal="fade"
            >
              <div className="gimg">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                />
              </div>
              <div className="gt">
                <b>{title}</b>
                <span>{description}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
