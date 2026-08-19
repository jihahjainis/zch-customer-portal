/**
 * Pure string masking helper, shared by the server (which is now the only
 * place that ever sees a plaintext email from reqres.in) and used to shape
 * the payload `/api/users` sends to the browser.
 *
 * Replaces everything before "@" with bullets, e.g.
 * `janet.weaver@reqres.in` → `••••••••••••@reqres.in`.
 */
export function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return "•".repeat(email.length);
  return `${"•".repeat(localPart.length)}@${domain}`;
}
