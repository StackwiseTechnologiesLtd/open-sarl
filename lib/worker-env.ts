type CfEnv = Record<string, unknown>;

/** Read a string from Workers `env` or Node `process.env` (vinext local dev uses `.dev.vars`). */
export function workerEnvString(key: string): string | undefined {
  const g = globalThis as { env?: CfEnv };
  const fromGlobal = g.env?.[key];
  if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();
  const fromProcess = process.env[key];
  if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
  return undefined;
}