import { expect, test } from "@playwright/test"
import * as lucide from "react-icons/lu"
import {
  defaultIconName,
  iconFor,
  legacyIconNames,
  lucideIconName,
} from "../src/components/ui/iconNames"

/** Icon names from the API: react-icons/lu export names, or legacy names. */
test.describe("icon names", () => {
  test("every legacy name maps to an installed Lucide icon", () => {
    expect(Object.keys(legacyIconNames)).toHaveLength(22)
    for (const [legacy, name] of Object.entries(legacyIconNames))
      expect(lucideIconName(legacy), legacy).toBe(name)
  })

  test("Lucide names resolve and anything else does not", () => {
    expect(lucideIconName("LuFactory")).toBe("LuFactory")
    expect(lucideIconName(" LuFactory ")).toBe("LuFactory")
    for (const name of [
      undefined,
      null,
      "",
      "factory",
      "Lufactory",
      "LuNotAnIcon",
      "FaBeer",
      "__esModule",
      "default",
      "constructor",
    ])
      expect(lucideIconName(name), String(name)).toBeUndefined()
  })

  test("a missing or unknown name draws the default icon", () => {
    expect(defaultIconName).toBe("LuSparkles")
    expect(iconFor(undefined)).toBe(lucide.LuSparkles)
    expect(iconFor("LuNotAnIcon")).toBe(lucide.LuSparkles)
    expect(iconFor("cart")).toBe(lucide.LuShoppingCart)
    expect(iconFor("LuFactory")).toBe(lucide.LuFactory)
  })
})
