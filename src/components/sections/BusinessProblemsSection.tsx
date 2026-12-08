export function BusinessProblemsSection() {
  return (
    <section className={"sec s-prob"} aria-labelledby={"h-prob"}>
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Sound familiar?"}</span>
            <h2 id={"h-prob"}>
              {"Your business is growing. Your manual work is growing faster."}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "These are the problems we hear most — and the ones AI now solves reliably."
            }
          </p>
        </div>
        <div className={"g4"} data-reveal-group>
          <div className={"card glass c-p"} data-reveal="fade">
            <span className={"n"}>{"01"}</span>
            <h3>{"Leads go cold after hours"}</h3>
            <p>
              {
                "Most inquiries arrive in the evening or at the weekend, when nobody is at the desk. By the time your team replies the next morning, the buyer has already booked a call with a competitor who answered first. Every missed hour quietly costs you revenue."
              }
            </p>
          </div>
          <div className={"card glass c-s"} data-reveal="fade">
            <span className={"n"}>{"02"}</span>
            <h3>{"Your team copies data by hand"}</h3>
            <p>
              {
                "Invoices, order forms and customer details get retyped from email into spreadsheets, then into your CRM or accounting tool. It eats hours every week, creates small errors that grow into big ones, and keeps skilled people stuck on admin."
              }
            </p>
          </div>
          <div className={"card glass c-t"} data-reveal="fade">
            <span className={"n"}>{"03"}</span>
            <h3>{"Support answers the same questions"}</h3>
            <p>
              {
                "Order status, pricing, opening hours, refund policy — the same ten questions arrive all day across chat, email and WhatsApp. Your support team spends its time repeating answers instead of solving the cases that genuinely need a person."
              }
            </p>
          </div>
          <div className={"card glass c-p"} data-reveal="fade">
            <span className={"n"}>{"04"}</span>
            <h3>{"Invisible in AI search"}</h3>
            <p>
              {
                "Buyers now ask ChatGPT, Perplexity and Google’s AI which company to hire. If your website is old, slow or thin on real content, those answers name your competitors instead — and you never even see the lost lead."
              }
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
