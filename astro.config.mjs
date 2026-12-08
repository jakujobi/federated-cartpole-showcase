// @ts-check
import { defineConfig } from "astro/config";

// Fully static output: every page is prerendered; no server runtime is deployed.
// The current live deployment uses a domain-root URL; no canonical `site` is needed for this static build.
// A `site` setting alone would not deploy this working tree; deployment is a separate owner decision.
export default defineConfig({
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
  vite: {
    build: {
      // Keep the payload honest: warn if any client chunk grows beyond a small budget.
      chunkSizeWarningLimit: 120,
    },
  },
});
