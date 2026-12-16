export function AIWorkflowSection() {
  return (
    <section className={"sec s-ai"} id={"ai"} aria-labelledby={"h-ai"}>
      <div className={"ai-bg"} aria-hidden="true" />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"See AI in action"}</span>
            <h2 id={"h-ai"}>
              {"From first inquiry to booked meeting, around the clock"}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "AI handles the routine steps. Your team approves every decision that matters."
            }
          </p>
        </div>
        <ol className={"flow"} data-reveal="fade">
          <li className={"fstep glass-d"}>
            <small>{"Step 1"}</small>
            <b>{"Inquiry received"}</b>
            <span>
              {
                "A prospect reaches out through website chat, a web form, WhatsApp or a phone call, at any hour."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 2"}</small>
            <b>{"Lead qualified"}</b>
            <span>
              {
                "The AI agent confirms budget, timeline and requirements, then scores the lead against your criteria."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 3"}</small>
            <b>{"CRM updated"}</b>
            <span>
              {
                "Contact details, a concise summary and the lead score are recorded in your CRM automatically."
              }
            </span>
          </li>
          <li className={"fstep glass-d on"}>
            <small>{"Step 4"}</small>
            <b>{"Follow up approved"}</b>
            <span>
              {
                "You receive one notification and approve the follow up with a single tap, or adjust it first."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 5"}</small>
            <b>{"Meeting booked"}</b>
            <span>
              {
                "The prospect selects a time that suits both sides and receives a calendar invitation immediately."
              }
            </span>
          </li>
        </ol>
      </div>
    </section>
  )
}
