import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "kakehashi-jp",
    entrypoint: "./src/worker/index.ts",
    compatibilityDate: "2026-12-13",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: {
        type: "d1",
        name: "kakehashi-db",
      },
    },
  },
} satisfies CloudflareConfig;
