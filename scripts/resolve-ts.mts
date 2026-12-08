/**
 * Lets schema scripts import app modules that use extensionless relative
 * imports, as Next.js allows: "./serviceIconPaths" resolves to
 * "./serviceIconPaths.ts". Load with `node --import ./scripts/resolve-ts.mts`.
 */
import { registerHooks } from "node:module"

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/^\.{1,2}\//.test(specifier) && !/\.[cm]?[jt]sx?$/.test(specifier))
      try {
        return nextResolve(`${specifier}.ts`, context)
      } catch {
        // Not a .ts file: resolve it as written.
      }
    return nextResolve(specifier, context)
  },
})
