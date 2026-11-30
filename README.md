# Exprovia Web Frontend (`exprovia.com`)

Official Next.js frontend application for **Exprovia** (`exprovia.com`), engineered for high-speed performance, programmatic SEO (200+ location pages), dynamic content rendering, and seamless integration with the Exprovia Multi-Tenant Core Engine.

- **System Architect & Technical PM:** Rasel Mridha
- **Frontend Lead:** Ashish
- **UI/Design Reference:** https://exprovia-web.vercel.app/
- **Production Target:** `https://exprovia.com`

---

## ⚠️ STRICT MANDATORY TECH STACK (DO NOT DEVIATE)

All development in this repository **MUST strictly adhere** to the approved architecture below. Introducing unapproved libraries, CSS frameworks, or state managers is strictly prohibited without PM approval.

| Layer | Mandatory Technology | Strict Enforcement Rules |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14+ (App Router)** | Server Components by default. Use `"use client"` ONLY for interactive leaves (Mega Menu toggle, Lead Forms, Chatbot). |
| **Language** | **TypeScript (Strict Mode)** | `strict: true` in `tsconfig.json`. Zero `any` types allowed. All API shapes must match `src/types/api.types.ts`. |
| **Styling** | **Tailwind CSS** | Match the design system of `exprovia-web.vercel.app`. Mobile-first responsive design. No external UI kits (MUI, AntD, Bootstrap). |
| **Icons & Media** | **Lucide React + `next/image`** | Use `lucide-react` exclusively for icons. All images must use `next/image` with explicit dimensions to guarantee `CLS < 0.05`. |
| **Forms & Validation** | **React Hook Form + Zod** | All form schemas must strictly match the backend `snake_case` lead contract. |
| **Data Fetching** | **Native `fetch` (Server) + TanStack Query (Client)** | Server-side fetches must pass `x-site-key` header and ISR cache tags. |
| **Code Quality** | **ESLint + Prettier** | Zero lint errors allowed before pushing to `staging`. |

---

## 🎯 Core Functional Requirements

1. **Zero Hardcoded Content (API-First & Mock-to-Live):**
   - Never hardcode navigation links, Mega Menu items, hero stats, services, or case studies inside UI components.
   - Build against typed mock payloads (`src/mocks/`) matching the Master API Contract.
   - Toggle between mock and live backend solely via `NEXT_PUBLIC_USE_MOCK=true|false`.
2. **Dynamic Mega Menu & Homepage:**
   - Hydrate layout, Mega Menu categories, and homepage sections from `GET /api/v1/public/bootstrap`.
3. **200+ Programmatic SEO Location Pages (`/locations/[slug]`):**
   - Implement SSG + On-Demand ISR using `generateStaticParams()` and `generateMetadata()`.
   - Inject dynamic **JSON-LD Structured Data** (`LocalBusiness`, `Service`, `FAQPage`) on every location page.
4. **On-Demand ISR Cache Revalidation Webhook (`/api/revalidate`):**
   - Expose `POST /api/revalidate` secured with `x-revalidation-secret` header so the backend can purge cache tags/paths within 2 seconds of admin updates.
5. **Context-Aware Lead Capture Form (`LeadCaptureForm.tsx`):**
   - Reusable across `/contact`, service pages, and location pages.
   - Auto-captures `source_page_url` (`window.location.href`) and pre-selects `service_interested`.
6. **Streaming RAG AI Chatbot Widget (`AiChatbotWidget.tsx`):**
   - Floating bottom-right widget consuming Server-Sent Events (`text/event-stream`) from `/api/chat` proxy route with smooth word-by-word rendering.

---

## 📁 Required Directory Structure

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── services/[slug]/page.tsx
│   │   ├── locations/[slug]/page.tsx
│   │   └── case-studies/[slug]/page.tsx
│   ├── api/
│   │   ├── revalidate/route.ts
│   │   └── chat/route.ts
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/          # Header, Footer, MegaMenu
│   ├── sections/        # HeroSection, ServicesGrid, StatsCounter
│   ├── widgets/         # LeadCaptureForm, AiChatbotWidget
│   └── ui/              # Reusable primitive components
├── mocks/               # Typed JSON mocks matching API contract
├── services/            # apiClient.ts & domain data fetchers
├── types/               # api.types.ts (Single Source of Truth)
└── utils/               # jsonLd.ts, cn.ts