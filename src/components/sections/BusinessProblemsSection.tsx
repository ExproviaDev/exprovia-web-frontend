export function BusinessProblemsSection() {
  return (
    <section className={"sec s-prob"} aria-labelledby={"h-prob"}>
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Common challenges"}</span>
            <h2 id={"h-prob"}>
              {"Your business is growing. Your manual work is growing faster."}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "These are the challenges we hear most often from business owners and operations leaders, and each one now has a proven solution."
            }
          </p>
        </div>
        <div className={"g4"} data-reveal-group>
          <div className={"card glass c-p"} data-reveal="fade">
            <span className={"n"}>{"01"}</span>
            <h3>{"Leads go cold after hours"}</h3>
            <p>
              {
                "Most inquiries arrive in the evening or at the weekend, when no one is available to respond. By the next morning, the prospect has often booked a call with a competitor who replied first."
              }
            </p>
          </div>
          <div className={"card glass c-s"} data-reveal="fade">
            <span className={"n"}>{"02"}</span>
            <h3>{"Teams spend hours on data entry"}</h3>
            <p>
              {
                "Invoices, orders and customer records are copied by hand between email, spreadsheets, the CRM and the accounting system. It slows the business down, creates costly errors and keeps skilled people on admin."
              }
            </p>
          </div>
          <div className={"card glass c-t"} data-reveal="fade">
            <span className={"n"}>{"03"}</span>
            <h3>{"Outdated websites and apps hold growth back"}</h3>
            <p>
              {
                "Slow websites, clunky customer portals and the lack of a mobile app cost you sales and make your brand look smaller than it is. Customers expect a fast, modern experience on every device."
              }
            </p>
          </div>
          <div className={"card glass c-p"} data-reveal="fade">
            <span className={"n"}>{"04"}</span>
            <h3>{"Your competitors appear in AI search, and you do not"}</h3>
            <p>
              {
                "Buyers now ask ChatGPT, Perplexity and Google’s AI answers which company to hire. Without a fast, well structured website, those answers recommend someone else, and the lost lead never shows up in your reports."
              }
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
