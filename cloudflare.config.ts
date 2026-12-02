import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "open-sarl",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-30",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      MAIL_DB: bindings.d1({
        name: "open-sarl-mail",
        id: "36fd7df3-3a67-48cd-8eb5-eb46371df5e9",
      }),
      EMAIL: bindings.sendEmail(),
    },
  }),
});
