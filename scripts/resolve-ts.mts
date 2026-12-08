/**
 * Lets schema scripts import app modules the way Next.js resolves them:
 * - "@/..." points at src/, as in tsconfig.json.
 * - Extensionless relative imports find their .ts or .tsx file.
 * Load with `node --import ./scripts/resolve-ts.mts`.
 */
import { registerHooks } from "node:module"
import { pathToFileURL } from "node:url"

const src = pathToFileURL(`${process.cwd()}/src/`).href

registerHooks({
  resolve(specifier, context, nextResolve) {
    const target = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), src).href
      : specifier
    const relative = /^(\.{1,2}\/|file:)/.test(target)
    if (relative && !/\.[cm]?[jt]sx?$|\.json$/.test(target))
      for (const extension of [".ts", ".tsx"])
        try {
          return nextResolve(`${target}${extension}`, context)
        } catch {
          // Try the next extension, then the specifier as written.
        }
    return nextResolve(target, context)
  },
})
