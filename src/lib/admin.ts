import type { AppSession } from "@/lib/session";

/** FSMeet usernames (userinfo `sub`) that may open the usage statistics. Comma-separated env, default `fsmeet`. */
export function adminSubs(): string[] {
  const raw = process.env.ADMIN_FSMEET_SUBS?.trim() || "fsmeet";
  return raw
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 0);
}

/** Admin check by FSMeet username, never by display name. Case-insensitive. */
export function isAdmin(session: Pick<AppSession, "fsmeetSub"> | null | undefined): boolean {
  if (!session?.fsmeetSub) return false;
  return adminSubs().includes(session.fsmeetSub.trim().toLowerCase());
}

/** Where a signed-in user lands after login and on the login page: admins go to /admin, everyone else to the diary. */
export function landingPath(session: Pick<AppSession, "fsmeetSub"> | null | undefined): "/admin" | "/" {
  return isAdmin(session) ? "/admin" : "/";
}
