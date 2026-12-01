import Image from "next/image"
import Link from "next/link"
import { anchors } from "@/config/routes"

export function InsightsSection() {
  return (
    <section className={"sec s-ins"} id={"insights"} aria-labelledby={"h-ins"}>
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Insights"}</span>
            <h2 id={"h-ins"}>{"Insights & AI guides"}</h2>
          </div>
          <p className={"lede"}>
            {"Practical guides for business owners — no jargon."}
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1629904853893-c2c8981a1dc5.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-p"}>{"Guide"}</span>
            </div>
            <div className={"pt"}>
              <b>{"AI chatbot vs AI agent: which does your business need?"}</b>
              <p>
                {
                  "A plain-English guide to what each can do, what they cost and how to choose."
                }
              </p>
              <small>{"6 min read"}</small>
            </div>
          </Link>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1531545514256-b1400bc00f31.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-s"}>{"E-commerce"}</span>
            </div>
            <div className={"pt"}>
              <b>{"How to add an AI shopping assistant to WooCommerce"}</b>
              <p>
                {
                  "Step by step, from product data to a live assistant that boosts order value."
                }
              </p>
              <small>{"8 min read"}</small>
            </div>
          </Link>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1549692520-acc6669e2f0c.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-t"}>{"AI search"}</span>
            </div>
            <div className={"pt"}>
              <b>{"Getting your business cited in Google’s AI answers"}</b>
              <p>
                {
                  "What actually helps your site appear in AI Overviews, ChatGPT and Perplexity."
                }
              </p>
              <small>{"5 min read"}</small>
            </div>
          </Link>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1551434678-e076c223a692.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-p"}>{"Automation"}</span>
            </div>
            <div className={"pt"}>
              <b>
                {"5 admin tasks every small business can automate this month"}
              </b>
              <p>
                {
                  "Quick wins with invoices, scheduling, follow-ups and reporting."
                }
              </p>
              <small>{"7 min read"}</small>
            </div>
          </Link>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1521737852567-6949f3f9f2b5.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-s"}>{"Security"}</span>
            </div>
            <div className={"pt"}>
              <b>{"Keeping your data safe when you use AI"}</b>
              <p>
                {
                  "Access controls, private models and the questions to ask any AI vendor."
                }
              </p>
              <small>{"6 min read"}</small>
            </div>
          </Link>
          <Link
            className={"post glass"}
            data-reveal="fade"
            href={anchors.insights}
          >
            <div className={"pimg"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1629904869392-ae2a682d4d01.jpg"}
                alt={""}
                loading={"lazy"}
              />
              <span className={"pill c-t"}>{"Case study"}</span>
            </div>
            <div className={"pt"}>
              <b>{"From spreadsheets to an AI-ready HR platform"}</b>
              <p>
                {
                  "Inside the Workwise build: architecture, timeline and results."
                }
              </p>
              <small>{"9 min read"}</small>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
