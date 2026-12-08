import type { SolutionPageInput } from "@/schemas/solutionPage.schema"

/**
 * The live demo and client quote for the solution pages that have them,
 * merged into the pages in solutions.mock.ts. The API sends them as fields of
 * the same record; they live here only to keep the mock readable.
 * Testimonials are demo content.
 */
type Extras = Pick<SolutionPageInput, "demo" | "testimonial">

export const solutionExtras: Readonly<Record<string, Extras>> = {
  "ecommerce-retail": {
    demo: {
      heading: "Watch it help a real shopper.",
      scenarios: [
        {
          label: "Find a product",
          channel: "Product page chat",
          messages: [
            {
              from: "customer",
              text: "I need a waterproof jacket for hiking, under $150.",
            },
            { from: "system", text: "Searched the catalogue · in stock only" },
            {
              from: "agent",
              text: "The Ridge Shell ($129) is the most waterproof option and comes in your size M. Shall I add it to your basket?",
            },
            { from: "customer", text: "Yes please." },
          ],
          outcome: "Added to basket · $129 order",
        },
        {
          label: "Where is my order?",
          channel: "WhatsApp",
          messages: [
            { from: "customer", text: "Hi, where is my order #48213?" },
            { from: "system", text: "Order verified · tracking fetched" },
            {
              from: "agent",
              text: "It left our warehouse yesterday and arrives tomorrow before 6pm. Here is your tracking link.",
            },
          ],
          outcome: "Resolved in 40 seconds · no ticket",
        },
      ],
    },
    testimonial: {
      quote:
        "The assistant answers most order questions before my team even sees them, and shoppers who use it spend noticeably more.",
      name: "Hannah Clarke",
      role: "E-commerce Director, Velora",
      metric: { value: "68%", label: "of chats resolved without a person" },
    },
  },

  "real-estate-hospitality": {
    demo: {
      heading: "Every enquiry answered, every viewing booked.",
      scenarios: [
        {
          label: "Book a viewing",
          channel: "Website chat",
          messages: [
            {
              from: "customer",
              text: "Is the 2-bed flat on Harbour Street still available?",
            },
            { from: "system", text: "Listing checked · available" },
            {
              from: "agent",
              text: "Yes, from 1 March at $1,850 a month. I have Saturday at 10:00 or 11:30. Which suits you?",
            },
            { from: "customer", text: "10:00 please." },
          ],
          outcome: "Viewing booked · added to the agent's calendar",
        },
        {
          label: "Hotel booking",
          channel: "WhatsApp",
          messages: [
            {
              from: "customer",
              text: "Do you have a sea-view double for 12–14 June?",
            },
            { from: "system", text: "Availability checked" },
            {
              from: "agent",
              text: "We do: $210 a night with breakfast. I have held one for 30 minutes; here is the link to confirm.",
            },
          ],
          outcome: "Direct booking · no OTA commission",
        },
      ],
    },
    testimonial: {
      quote:
        "Weekend enquiries used to wait until Monday. Now viewings are booked while people are still on the listing.",
      name: "Daniel Reyes",
      role: "Operations Manager, Harbor Homes",
      metric: { value: "3×", label: "more viewings booked out of hours" },
    },
  },

  "automate-customer-support": {
    demo: {
      heading: "Answers your customers can trust.",
      scenarios: [
        {
          label: "Policy question",
          channel: "Website chat",
          messages: [
            {
              from: "customer",
              text: "Can I change my plan in the middle of the month?",
            },
            { from: "system", text: "Answer from Help Center › Billing" },
            {
              from: "agent",
              text: "Yes. Upgrades apply straight away and you pay the difference; downgrades start on your next billing date.",
            },
          ],
          outcome: "Resolved · answer cited from your help centre",
        },
        {
          label: "Hand-off to a person",
          channel: "Email",
          messages: [
            {
              from: "customer",
              text: "I was charged twice this month.",
            },
            {
              from: "agent",
              text: "Sorry about that. I can see two charges on 3 March, so I am passing this to billing with the details.",
            },
            { from: "system", text: "Escalated to Billing · summary attached" },
          ],
          outcome: "Escalated with full context in 20 seconds",
        },
      ],
    },
    testimonial: {
      quote:
        "Our queue halved in the first month, and the team finally has time for the conversations that need a person.",
      name: "Grace Okafor",
      role: "Head of Customer Care, Lumora Clinics",
      metric: { value: "52%", label: "fewer tickets reaching the team" },
    },
  },

  "ai-lead-qualification": {
    demo: {
      heading: "From first message to booked meeting.",
      scenarios: [
        {
          label: "Qualified lead",
          channel: "Website chat",
          messages: [
            {
              from: "customer",
              text: "We need a CRM setup for our 25-person sales team.",
            },
            { from: "system", text: "Score 86/100 · budget and timeline fit" },
            {
              from: "agent",
              text: "That is a great fit. Alex leads our CRM projects and has Tuesday 2pm free. Shall I book it?",
            },
            { from: "customer", text: "Tuesday works." },
          ],
          outcome: "Meeting booked · lead synced to the CRM",
        },
        {
          label: "Not a fit yet",
          channel: "WhatsApp",
          messages: [
            {
              from: "customer",
              text: "It's just me, with about 10 leads a month.",
            },
            { from: "system", text: "Score 34/100 · moved to nurture" },
            {
              from: "agent",
              text: "Our builds suit larger teams, so I have sent you our free lead-handling checklist instead.",
            },
          ],
          outcome: "Nurtured politely · no rep time spent",
        },
      ],
    },
    testimonial: {
      quote:
        "Reps now spend their day with real buyers instead of chasing people who were never going to buy.",
      name: "Marcus Bell",
      role: "VP Sales, Orbitly",
      metric: { value: "41%", label: "more meetings with qualified buyers" },
    },
  },

  "invoice-document-ai": {
    demo: {
      heading: "From inbox to ledger without typing.",
      scenarios: [
        {
          label: "Supplier invoice",
          channel: "Accounts inbox",
          messages: [
            { from: "system", text: "New invoice from Northwind Supplies" },
            {
              from: "agent",
              text: "Read INV-2291: $4,280.00, due 30 April, matched to PO-7781. Draft bill created and sent for approval.",
            },
          ],
          outcome: "Processed in 12 seconds",
        },
        {
          label: "Mismatch caught",
          channel: "Accounts inbox",
          messages: [
            { from: "system", text: "New invoice from Bluepeak Freight" },
            {
              from: "agent",
              text: "The invoice says 14 pallets but the delivery shows 12. I have put it on hold and asked the supplier for a correction.",
            },
          ],
          outcome: "$280 overcharge stopped before payment",
        },
      ],
    },
    testimonial: {
      quote:
        "Invoices are posted the day they arrive, and month end is spent checking exceptions instead of typing.",
      name: "Lena Fischer",
      role: "Finance Lead, Northwind",
      metric: { value: "85%", label: "of invoices processed with no typing" },
    },
  },
}
