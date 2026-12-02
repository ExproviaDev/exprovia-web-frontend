import { anchors } from "@/config/routes"
import type { Project, ProjectCapability } from "@/types/api.types"

/** Filter labels on /work, in display order. */
export const projectCapabilities: readonly {
  id: ProjectCapability
  label: string
}[] = [
  { id: "ai", label: "AI agents & assistants" },
  { id: "web", label: "Web platforms" },
  { id: "automation", label: "Automation & documents" },
  { id: "commerce", label: "E-commerce" },
  { id: "mobile", label: "Mobile apps" },
]

/**
 * Delivered projects, in display order. The homepage "Selected work" grid
 * shows the `featured` ones; /work shows them all.
 */
export const projects: readonly Project[] = [
  {
    id: "workwise",
    client: "Workwise",
    sector: "HR platform · SaaS",
    tone: "p",
    capabilities: ["web", "automation", "ai"],
    headline: "Cut payroll prep from 3 days to 4 hours",
    summary:
      "A web platform for attendance, leave and payroll with automated approvals and an AI policy assistant.",
    visual: { kind: "mockup", mockup: "workwise" },
    overlay: {
      title: "Payroll approved",
      text: "248 employees · ready in 4 hours",
    },
    results: [
      { value: "80%", label: "less manual data entry" },
      { value: "4 hrs", label: "payroll prep, down from 3 days" },
      { value: "100%", label: "approvals tracked" },
    ],
    stack: ["Next.js", "NestJS", "PostgreSQL", "AI assistant"],
    featured: true,
    story: { label: "Read the Workwise story", href: anchors.spotlight },
  },
  {
    id: "fixflow",
    client: "FixFlow",
    sector: "Field service · Mobile app",
    tone: "s",
    capabilities: ["mobile", "ai"],
    headline: "Technicians now handle 30% more jobs a day",
    summary:
      "Scheduling, routing and on-site invoicing in one app, with AI that plans the day’s route.",
    visual: { kind: "mockup", mockup: "fixflow" },
    overlay: {
      title: "Route optimised",
      text: "6 jobs planned · 42 minutes of driving saved",
    },
    results: [
      { value: "+30%", label: "jobs completed per technician" },
      { value: "42 min", label: "driving saved per day" },
    ],
    stack: ["React Native", "Node.js", "PostgreSQL", "Route AI"],
    featured: true,
  },
  {
    id: "examly",
    client: "Examly",
    sector: "Education · Exam platform",
    tone: "t",
    capabilities: ["web"],
    headline: "12,000 students sat live exams without a hitch",
    summary:
      "A secure online exam platform with live timers, auto-marking and results analytics.",
    visual: { kind: "mockup", mockup: "examly" },
    overlay: {
      title: "Exam auto-marked",
      text: "1,240 results published instantly",
    },
    results: [
      { value: "12,000", label: "students in live exams" },
      { value: "Instant", label: "auto-marked results" },
    ],
    stack: ["Next.js", "NestJS", "PostgreSQL", "Docker"],
    featured: true,
  },
  {
    id: "lumora",
    client: "Lumora",
    sector: "E-commerce · AI assistant",
    tone: "p",
    capabilities: ["ai", "commerce"],
    headline: "Average order value up 22% in three months",
    summary:
      "An AI shopping assistant for a WooCommerce fashion store that recommends products and answers order questions.",
    visual: {
      kind: "image",
      src: "/images/home/photo-1603201667230-bd139210db18.jpg",
      alt: "Team working on an online store",
    },
    overlay: {
      title: "Shopping assistant",
      text: "“Here are 3 jackets in your size under $120.”",
    },
    results: [
      { value: "+22%", label: "average order value" },
      { value: "3 months", label: "from launch to result" },
    ],
    stack: ["WooCommerce", "WordPress", "OpenAI", "n8n"],
    featured: true,
  },
  {
    id: "northwind",
    client: "Northwind",
    sector: "Finance · Document AI",
    tone: "s",
    capabilities: ["automation", "ai"],
    headline: "2,000 invoices a month processed automatically",
    summary:
      "Document AI that reads supplier invoices, checks them against orders and posts them to accounting.",
    visual: { kind: "video" },
    overlay: {
      title: "Invoice processed",
      text: "Vendor, amount and due date extracted · sent for approval",
    },
    results: [
      { value: "2,000", label: "invoices a month, hands-free" },
      { value: "3-way", label: "match against orders" },
    ],
    stack: ["Python", "Document AI", "n8n", "PostgreSQL"],
    featured: true,
  },
  {
    id: "bluepeak",
    client: "Bluepeak Realty",
    sector: "Real estate · Voice agent",
    tone: "t",
    capabilities: ["ai"],
    headline: "Every after-hours call answered and booked",
    summary:
      "An AI voice agent that answers property inquiries, qualifies buyers and books viewings 24/7.",
    visual: {
      kind: "image",
      src: "/images/home/photo-1556761175-b413da4baf72.jpg",
      alt: "Three colleagues in a meeting room",
    },
    overlay: {
      title: "Voice agent · call answered",
      text: "Viewing booked for Saturday, 11:00",
    },
    results: [
      { value: "24/7", label: "inquiries answered" },
      { value: "0", label: "missed after-hours calls" },
    ],
    stack: ["Voice AI", "HubSpot", "Google Calendar", "Make"],
    featured: true,
  },
]
