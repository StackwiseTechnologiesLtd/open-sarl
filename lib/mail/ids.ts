export function mailId(): string {
  return crypto.randomUUID();
}

export function mailSnippet(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max - 1)}…`;
}

export function threadIdFromSubject(subject: string): string {
  const base = subject
    .replace(/^(re|fw|fwd):\s*/gi, "")
    .trim()
    .toLowerCase();
  return base ? `subj:${base.slice(0, 200)}` : mailId();
}