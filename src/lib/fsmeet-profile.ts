/**
 * Public FSMeet web origin for profile links. `FSMEET_WEB_URL` wins. Otherwise it follows the
 * FSMeet API this image was built for: staging API -> staging web, everything else -> production.
 */
export function fsmeetWebUrl(): string {
  const configured = process.env.FSMEET_WEB_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  const api = process.env.FSMEET_API_URL?.trim() ?? "";
  try {
    if (new URL(api).hostname === "api.dev.fsmeet.dffb.org") return "https://dev.fsmeet.dffb.org";
  } catch {
    // No or invalid API URL: fall back to production.
  }
  return "https://fsmeet.com";
}

/** Public profile page: `{web}/users/{username}`. The FSMeet username is `users.fsmeet_sub`. */
export function fsmeetProfileUrl(username: string): string {
  return `${fsmeetWebUrl()}/users/${encodeURIComponent(username)}`;
}
