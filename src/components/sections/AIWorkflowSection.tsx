
export function AIWorkflowSection() {
  return (
    <section className={"sec s-ai"} id={"ai"} aria-labelledby={"h-ai"}>
      <div className={"ai-bg"} aria-hidden="true" />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"See AI in action"}</span>
            <h2 id={"h-ai"}>
              {"From inquiry to booked meeting — while your team sleeps"}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "AI does the routine steps. A person approves anything that matters."
            }
          </p>
        </div>
        <ol className={"flow"} data-reveal="fade">
          <li className={"fstep glass-d"}>
            <small>{"Step 1"}</small>
            <b>{"Lead arrives"}</b>
            <span>
              {
                "A message comes in through chat, a web form, WhatsApp or a phone call — at any hour."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 2"}</small>
            <b>{"AI qualifies"}</b>
            <span>
              {
                "The agent asks about budget, timeline and needs, and scores the lead against your rules."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 3"}</small>
            <b>{"CRM updated"}</b>
            <span>
              {
                "Contact details, a short summary and the score are saved to your CRM automatically."
              }
            </span>
          </li>
          <li className={"fstep glass-d on"}>
            <small>{"Step 4"}</small>
            <b>{"You approve"}</b>
            <span>
              {
                "You get one notification. Approve the follow-up with a tap, or edit it first."
              }
            </span>
          </li>
          <li className={"fstep glass-d"}>
            <small>{"Step 5"}</small>
            <b>{"Meeting booked"}</b>
            <span>
              {
                "The buyer picks a slot that suits both of you and receives a calendar invite."
              }
            </span>
          </li>
        </ol>
      </div>
    </section>
  )
}
