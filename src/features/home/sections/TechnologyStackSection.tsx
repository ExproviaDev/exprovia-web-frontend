import Image from "next/image"
export function TechnologyStackSection() {
  return (
    <section className={"sec s-stack"} aria-labelledby={"h-stack"}>
      <div className={"blob b-p"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Stack"}</span>
            <h2 id={"h-stack"}>{"The AI & tech stack behind our work"}</h2>
          </div>
          <p className={"lede"}>
            {
              "We pick tools per project for quality, cost and privacy — never one-size-fits-all."
            }
          </p>
        </div>
        <div className={"stack"}>
          <div className={"glass"}>
            <h3>{"AI models"}</h3>
            <div className={"chips"}>
              <span className={"tech"}>{"OpenAI"}</span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/anthropic.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Claude"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/googlegemini.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Gemini"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/meta.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Llama"}
              </span>
            </div>
          </div>
          <div className={"glass"}>
            <h3>{"Frameworks"}</h3>
            <div className={"chips"}>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/langchain.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"LangChain"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/python.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Python"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/huggingface.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Hugging Face"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/modelcontextprotocol.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"MCP"}
              </span>
            </div>
          </div>
          <div className={"glass"}>
            <h3>{"Automation"}</h3>
            <div className={"chips"}>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/n8n.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"n8n"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/make.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Make"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/zapier.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Zapier"}
              </span>
            </div>
          </div>
          <div className={"glass"}>
            <h3>{"Platforms"}</h3>
            <div className={"chips"}>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/nextdotjs.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Next.js"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/nestjs.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"NestJS"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/react.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"React"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/wordpress.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"WordPress"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/woocommerce.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"WooCommerce"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/shopify.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Shopify"}
              </span>
            </div>
          </div>
          <div className={"glass"}>
            <h3>{"Data & Cloud"}</h3>
            <div className={"chips"}>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/postgresql.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"PostgreSQL"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/mongodb.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"MongoDB"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/googlecloud.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Google Cloud"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/vercel.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Vercel"}
              </span>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/docker.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Docker"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
