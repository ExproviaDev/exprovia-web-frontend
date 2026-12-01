import type { CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import { anchors, pages } from "@/config/routes"
import { BackgroundVideo } from "@/components/ui/BackgroundVideo"
import { media } from "@/config/media"

export function FeaturedWorkSection() {
  return (
    <section className={"sec s-work"} id={"work"} aria-labelledby={"h-work"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Selected work"}</span>
            <h2 id={"h-work"}>{"Real systems, real results"}</h2>
          </div>
          <p className={"lede"}>
            {
              "A few of the AI systems, platforms and apps we have shipped recently."
            }
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage st-p"}>
              <div className={"laptop"} aria-hidden={"true"}>
                <div className={"scr"}>
                  <div className={"ui-side"}>
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className={"ui-main"}>
                    <div className={"ui-row"}>
                      <div className={"ui-s"}>
                        <b>{"Headcount 248"}</b>
                        <i />
                      </div>
                      <div className={"ui-s"}>
                        <b>{"Present 231"}</b>
                        <i />
                      </div>
                      <div className={"ui-s"}>
                        <b>{"On leave 17"}</b>
                        <i />
                      </div>
                    </div>
                    <div className={"ui-row f"}>
                      <div className={"ui-c"}>
                        <span style={{ height: "38%" } as CSSProperties} />
                        <span style={{ height: "60%" } as CSSProperties} />
                        <span style={{ height: "50%" } as CSSProperties} />
                        <span style={{ height: "78%" } as CSSProperties} />
                        <span style={{ height: "62%" } as CSSProperties} />
                        <span style={{ height: "86%" } as CSSProperties} />
                        <span style={{ height: "72%" } as CSSProperties} />
                        <span style={{ height: "94%" } as CSSProperties} />
                      </div>
                      <div className={"ui-l side"}>
                        <i />
                        <i />
                        <i />
                        <i />
                      </div>
                    </div>
                  </div>
                </div>
                <div className={"base"} />
              </div>
              <div className={"ov glass"}>
                <b>{"Payroll approved"}</b>
                <span>{"248 employees · ready in 4 hours"}</span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-p"}>{"HR platform · SaaS"}</span>
                <b>{"Workwise"}</b>
              </div>
              <h3>{"Cut payroll prep from 3 days to 4 hours"}</h3>
              <p>
                {
                  "A web platform for attendance, leave and payroll with automated approvals and an AI policy assistant."
                }
              </p>
            </div>
          </Link>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage st-s"}>
              <div className={"phone"} aria-hidden={"true"}>
                <div className={"pscr"}>
                  <div className={"ui-t"}>
                    {"Today’s jobs "}
                    <em>{"6"}</em>
                  </div>
                  <div className={"job hot"}>
                    <b>{"AC repair · 9:30"}</b>
                    <i />
                  </div>
                  <div className={"job"}>
                    <b>{"Boiler check · 11:00"}</b>
                    <i />
                  </div>
                  <div className={"job"}>
                    <b>{"Install · 14:00"}</b>
                    <i />
                  </div>
                  <div className={"job"}>
                    <b>{"Quote visit · 16:30"}</b>
                    <i />
                  </div>
                </div>
              </div>
              <div className={"phone p2"} aria-hidden={"true"}>
                <div className={"pscr"}>
                  <div className={"ui-t"}>{"Route"}</div>
                  <div className={"map"} />
                  <div className={"job"}>
                    <b>{"Next stop · 2.4 km"}</b>
                    <i />
                  </div>
                </div>
              </div>
              <div className={"ov glass"}>
                <b>{"Route optimised"}</b>
                <span>{"6 jobs planned · 42 minutes of driving saved"}</span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-s"}>
                  {"Field service · Mobile app"}
                </span>
                <b>{"FixFlow"}</b>
              </div>
              <h3>{"Technicians now handle 30% more jobs a day"}</h3>
              <p>
                {
                  "Scheduling, routing and on-site invoicing in one app, with AI that plans the day’s route."
                }
              </p>
            </div>
          </Link>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage st-t"}>
              <div className={"laptop"} aria-hidden={"true"}>
                <div className={"scr"}>
                  <div className={"ui-main w"}>
                    <div className={"ui-t"}>
                      {"Question 12 of 40 "}
                      <em>{"18:42 left"}</em>
                    </div>
                    <div className={"ui-l"}>
                      <i />
                      <i />
                    </div>
                    <div className={"opt"}>{"A. Photosynthesis"}</div>
                    <div className={"opt sel"}>{"B. Cellular respiration"}</div>
                    <div className={"opt"}>{"C. Fermentation"}</div>
                    <div className={"opt"}>{"D. Osmosis"}</div>
                  </div>
                </div>
                <div className={"base"} />
              </div>
              <div className={"ov glass"}>
                <b>{"Exam auto-marked"}</b>
                <span>{"1,240 results published instantly"}</span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-t"}>
                  {"Education · Exam platform"}
                </span>
                <b>{"Examly"}</b>
              </div>
              <h3>{"12,000 students sat live exams without a hitch"}</h3>
              <p>
                {
                  "A secure online exam platform with live timers, auto-marking and results analytics."
                }
              </p>
            </div>
          </Link>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage photo"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1603201667230-bd139210db18.jpg"}
                alt={"Team working on an online store"}
                loading={"lazy"}
              />
              <div className={"ov glass"}>
                <b>{"Shopping assistant"}</b>
                <span>{"“Here are 3 jackets in your size under $120.”"}</span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-p"}>
                  {"E-commerce · AI assistant"}
                </span>
                <b>{"Lumora"}</b>
              </div>
              <h3>{"Average order value up 22% in three months"}</h3>
              <p>
                {
                  "An AI shopping assistant for a WooCommerce fashion store that recommends products and answers order questions."
                }
              </p>
            </div>
          </Link>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage photo"}>
              <BackgroundVideo media={media.featuredWork} />
              <div className={"ov glass"}>
                <b>{"Invoice processed"}</b>
                <span>
                  {"Vendor, amount and due date extracted · sent for approval"}
                </span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-s"}>{"Finance · Document AI"}</span>
                <b>{"Northwind"}</b>
              </div>
              <h3>{"2,000 invoices a month processed automatically"}</h3>
              <p>
                {
                  "Document AI that reads supplier invoices, checks them against orders and posts them to accounting."
                }
              </p>
            </div>
          </Link>
          <Link
            className={"case glass"}
            data-reveal="fade"
            href={anchors.spotlight}
          >
            <div className={"stage photo"}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={"/images/home/photo-1556761175-b413da4baf72.jpg"}
                alt={"Three colleagues in a meeting room"}
                loading={"lazy"}
              />
              <div className={"ov glass"}>
                <b>{"Voice agent · call answered"}</b>
                <span>{"Viewing booked for Saturday, 11:00"}</span>
              </div>
            </div>
            <div className={"cb"}>
              <div className={"meta"}>
                <span className={"pill c-t"}>
                  {"Real estate · Voice agent"}
                </span>
                <b>{"Bluepeak Realty"}</b>
              </div>
              <h3>{"Every after-hours call answered and booked"}</h3>
              <p>
                {
                  "An AI voice agent that answers property inquiries, qualifies buyers and books viewings 24/7."
                }
              </p>
            </div>
          </Link>
        </div>
        <div className={"more"}>
          <Link className={"btn pri"} href={pages.veloraCaseStudy}>
            {"All case studies"}
          </Link>
        </div>
      </div>
    </section>
  )
}
