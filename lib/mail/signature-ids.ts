export const BUILTIN_SIGNATURE_IDS = new Set(["sig-open-fr", "sig-open-en"]);

export function isBuiltinSignatureId(id: string): boolean {
  return BUILTIN_SIGNATURE_IDS.has(id);
}