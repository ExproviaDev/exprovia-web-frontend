const companies = [
  "Northwind",
  "Bluepeak",
  "Lumora",
  "Kestrel Labs",
  "Verdant Health",
  "Orbitly",
  "Harbor & Co",
  "Novaline",
]

export function TrustSection() {
  return (
    <section className={"trust"} aria-label={"Trusted by"}>
      <div className={"wrap"}>
        <p>
          {"Trusted by businesses in the UK, USA, Germany, Australia & Canada"}
        </p>
        <div className={"mq"}>
          <div className={"logos"}>
            {[...companies, ...companies].map((name, i) => (
              <span
                key={`${i}-${name}`}
                aria-hidden={i >= companies.length || undefined}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
