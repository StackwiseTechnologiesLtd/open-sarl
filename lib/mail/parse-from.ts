/** Parse `Display Name <addr@domain>` or a bare address into Cloudflare send fields. */
export function parseFromAddress(raw: string): { email: string; name?: string } {
  const trimmed = raw.trim();
  const match = /^([^<]+)<([^>]+)>$/.exec(trimmed.replace(/\s+/g, " "));
  if (match) {
    const name = match[1].trim().replace(/^["']|["']$/g, "");
    const email = match[2].trim();
    return name ? { email, name } : { email };
  }
  return { email: trimmed };
}