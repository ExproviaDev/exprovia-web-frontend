import { expect, test } from "@playwright/test"
import { pageTitle } from "../src/utils/title"
import { repairNameInHeading, sentenceName } from "../src/utils/sentenceName"

test("a dashboard title loses the brand the title template adds", () => {
  expect(pageTitle("Desktop App Development | Exprovia")).toBe(
    "Desktop App Development",
  )
  expect(pageTitle("AI for WooCommerce – Exprovia")).toBe("AI for WooCommerce")
  expect(pageTitle("Exprovia")).toBe("Exprovia")
  expect(pageTitle("Why Exprovia works")).toBe("Why Exprovia works")
})

test("a service name reads naturally inside a heading", () => {
  expect(sentenceName("CRM and ERP Software")).toBe("CRM and ERP software")
  expect(sentenceName("Stripe Billing and Admin Dashboards")).toBe(
    "Stripe billing and admin dashboards",
  )
  expect(
    repairNameInHeading(
      "Where crm and erp software make a difference",
      "CRM and ERP Software",
    ),
  ).toBe("Where CRM and ERP software makes a difference")
  expect(
    repairNameInHeading(
      "Where ai voice agents make a difference",
      "AI Voice Agents",
    ),
  ).toBe("Where AI voice agents make a difference")
  expect(repairNameInHeading("Why it works", "AI Voice Agents")).toBe(
    "Why it works",
  )
})
