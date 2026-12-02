import { afterEach, describe, expect, it } from "vitest";
import { workerEnvIsDevelopment, workerEnvString } from "@/lib/worker-env";

describe("workerEnvString", () => {
  const prev = process.env.MAIL_INGEST_SECRET;

  afterEach(() => {
    if (prev === undefined) delete process.env.MAIL_INGEST_SECRET;
    else process.env.MAIL_INGEST_SECRET = prev;
    delete (globalThis as { env?: Record<string, string> }).env;
  });

  it("reads MAIL_INGEST_SECRET from global env", () => {
    (globalThis as { env?: Record<string, string> }).env = { MAIL_INGEST_SECRET: "from-worker" };
    delete process.env.MAIL_INGEST_SECRET;
    expect(workerEnvString("MAIL_INGEST_SECRET")).toBe("from-worker");
  });

  it("falls back to process.env", () => {
    process.env.MAIL_INGEST_SECRET = "from-node";
    expect(workerEnvString("MAIL_INGEST_SECRET")).toBe("from-node");
  });
});

describe("workerEnvIsDevelopment", () => {
  afterEach(() => {
    delete (globalThis as { env?: Record<string, string> }).env;
  });

  it("detects development from worker env", () => {
    (globalThis as { env?: Record<string, string> }).env = { NODE_ENV: "development" };
    expect(workerEnvIsDevelopment()).toBe(true);
  });
});