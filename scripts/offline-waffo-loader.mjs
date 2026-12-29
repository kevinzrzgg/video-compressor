// Loader hook for scripts/offline-waffo.mjs only: points the handlers' "@waffo/pancake-ts" import at
// the offline stand-in, so the real webhook code runs without Waffo's key or the network.
export async function resolve(spec, ctx, next) {
  if (spec === "@waffo/pancake-ts") return { url: new URL("./offline-waffo-pancake.mjs", import.meta.url).href, shortCircuit: true };
  return next(spec, ctx);
}
