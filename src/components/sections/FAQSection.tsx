import { faqs } from "@/content/faqs"

export function FAQSection() {
  return (
    <section className={"sec s-faq"} aria-labelledby={"h-faq"}>
      <div className={"blob b-p"} />
      <div className={"wrap faq"}>
        <div>
          <div className={"sh"} data-reveal="rise">
            <div>
              <span className={"kick"}>{"FAQ"}</span>
              <h2 id={"h-faq"}>{"Frequently asked questions"}</h2>
            </div>
            <p className={"lede"}>
              {
                "Can’t find your answer? Ask our AI assistant or book a free consultation."
              }
            </p>
          </div>
        </div>
        <div className={"faq-l glass"} data-reveal="fade">
          {faqs.map(({ question, answer }, index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
