import type { RowDataPacket } from "mysql2";
import { adminSubs } from "@/lib/admin";
import { fsmeetProfileUrl } from "@/lib/fsmeet-profile";
import { ensureSchema, getPool } from "@/lib/db";

export const LAST_SEEN_THROTTLE_MINUTES = 5;

/** Records that the signed-in user is active. Writes at most once per throttle window and never throws. */
export async function touchLastSeen(userId: string): Promise<void> {
  try {
    await ensureSchema();
    await getPool().query(
      `UPDATE users
       SET last_seen_at = UTC_TIMESTAMP(3)
       WHERE id = ?
         AND (last_seen_at IS NULL OR last_seen_at < UTC_TIMESTAMP(3) - INTERVAL ? MINUTE)`,
      [userId, LAST_SEEN_THROTTLE_MINUTES],
    );
  } catch (error) {
    console.error("Could not record last seen", error);
  }
}

export type UsageUser = {
  username: string;
  displayName: string;
  profileUrl: string;
  signedUpAt: string;
  lastActivityAt: string | null;
};

export type UsageStats = {
  generatedAt: string;
  totals: {
    users: number;
    active7Days: number;
    active30Days: number;
    active12Months: number;
  };
  users: UsageUser[];
};

/**
 * Last activity per user: the latest of users.last_seen_at and the user's newest
 * session created_at / updated_at. NULL-safe, so historic training counts before
 * last_seen_at has data. All timestamps are stored in UTC.
 */
const LAST_ACTIVITY = `
  CASE
    WHEN u.last_seen_at IS NULL THEN s.last_session_at
    WHEN s.last_session_at IS NULL THEN u.last_seen_at
    ELSE GREATEST(u.last_seen_at, s.last_session_at)
  END`;

const FROM = `
  FROM users u
  LEFT JOIN (
    SELECT user_id, GREATEST(MAX(created_at), MAX(updated_at)) AS last_session_at
    FROM sessions
    GROUP BY user_id
  ) s ON s.user_id = u.id`;

/** Admins (ADMIN_FSMEET_SUBS) are administrative accounts and are left out of the statistics. */
function excludeAdmins(): { where: string; params: string[] } {
  const admins = adminSubs();
  if (admins.length === 0) return { where: "", params: [] };
  return {
    where: `WHERE LOWER(u.fsmeet_sub) NOT IN (${admins.map(() => "?").join(", ")})`,
    params: admins,
  };
}

function toIso(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  const text = String(value).trim();
  if (!text) return null;
  const parsed = new Date(text.replace(" ", "T") + (text.endsWith("Z") ? "" : "Z"));
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

type TotalsRow = RowDataPacket & {
  users: number | string;
  active_7d: number | string | null;
  active_30d: number | string | null;
  active_12m: number | string | null;
};

type UserRow = RowDataPacket & {
  fsmeet_sub: string;
  display_name: string;
  created_at: string;
  last_activity_at: string | null;
};

export async function readUsageStats(): Promise<UsageStats> {
  await ensureSchema();
  const db = getPool();
  const excluded = excludeAdmins();
  const [totals] = await db.query<TotalsRow[]>(
    `SELECT
       COUNT(*) AS users,
       SUM(${LAST_ACTIVITY} >= UTC_TIMESTAMP(3) - INTERVAL 7 DAY) AS active_7d,
       SUM(${LAST_ACTIVITY} >= UTC_TIMESTAMP(3) - INTERVAL 30 DAY) AS active_30d,
       SUM(${LAST_ACTIVITY} >= UTC_TIMESTAMP(3) - INTERVAL 12 MONTH) AS active_12m
     ${FROM}
     ${excluded.where}`,
    excluded.params,
  );
  const [rows] = await db.query<UserRow[]>(
    `SELECT u.fsmeet_sub, u.display_name, u.created_at, ${LAST_ACTIVITY} AS last_activity_at
     ${FROM}
     ${excluded.where}
     ORDER BY last_activity_at IS NULL, last_activity_at DESC, u.created_at DESC`,
    excluded.params,
  );
  const row = totals[0];
  return {
    generatedAt: new Date().toISOString(),
    totals: {
      users: Number(row?.users ?? 0),
      active7Days: Number(row?.active_7d ?? 0),
      active30Days: Number(row?.active_30d ?? 0),
      active12Months: Number(row?.active_12m ?? 0),
    },
    users: rows.map((user) => ({
      username: user.fsmeet_sub,
      displayName: user.display_name,
      profileUrl: fsmeetProfileUrl(user.fsmeet_sub),
      signedUpAt: toIso(user.created_at) ?? "",
      lastActivityAt: toIso(user.last_activity_at),
    })),
  };
}
