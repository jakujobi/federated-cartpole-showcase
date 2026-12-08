import { defineConfig } from "@playwright/test";

// All e2e traffic stays on loopback. The port is fixed at 4321 unless
// E2E_PORT is set, so the suite can run beside an unrelated service that
// already occupies the default port (e.g. a long-lived preview session).
// E2E_PORT must be an integer in 1024..65535; anything else is rejected
// before any server starts.
//
// Reusing a pre-existing server is opt-in only (PW_REUSE_PREVIEW=1). Never set
// it for an unverified server: Playwright would otherwise run the suite against
// whatever already answers on the target port (e.g. a stale or unrelated
// process) without any content check. The default starts a fresh `npm run
// preview` bound to 127.0.0.1 and fails fast with a port-in-use error if
// something else already occupies the port, rather than silently trusting it.
// Explicit alternative: start and verify `npm run preview` yourself, then run
// `PW_REUSE_PREVIEW=1 npm run test:e2e` to reuse that exact server.
//
// This config is dev tooling only: `astro build` never reads it, so no test
// port is emitted into dist (scripts/release_check.py would fail the build if
// a port literal leaked into the output).
const HOST = "127.0.0.1";
const DEFAULT_PORT = 4321;

function resolvePort(): number {
  const raw = process.env.E2E_PORT;
  if (raw === undefined || raw === "") return DEFAULT_PORT;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error(`E2E_PORT must be an integer between 1024 and 65535, got "${raw}"`);
  }
  return port;
}

const PORT = resolvePort();
const BASE_URL = `http://${HOST}:${PORT}/`;

export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 45_000,
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    browserName: "firefox",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: `npm run preview -- --port ${PORT} --host ${HOST}`,
    url: BASE_URL,
    reuseExistingServer: process.env.PW_REUSE_PREVIEW === "1",
    timeout: 60_000,
  },
});
