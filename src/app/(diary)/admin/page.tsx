import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { COOKIE, openSession } from "@/lib/session";
import { readUsageStats, type UsageStats } from "@/lib/usage";

export const dynamic = "force-dynamic";

const DATE_TIME = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDateTime(iso: string | null): string {
  if (!iso) return "–";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "–" : `${DATE_TIME.format(date)} Uhr`;
}

export default async function AdminUsagePage() {
  const jar = await cookies();
  const session = await openSession(jar.get(COOKIE)?.value);
  if (!session) redirect("/login");
  if (!isAdmin(session)) notFound();

  let stats: UsageStats | null = null;
  try {
    stats = await readUsageStats();
  } catch (error) {
    console.error(error);
  }

  return (
    <>
      <p className="eyebrow">Admin</p>
      <h1>Nutzungsstatistiken</h1>
      {stats ? (
        <>
          <div className="usage-kpis">
            <section className="card usage-kpi">
              <p className="eyebrow">Nutzer gesamt</p>
              <p className="stat-number">{stats.totals.users}</p>
            </section>
            <section className="card usage-kpi">
              <p className="eyebrow">Aktiv · 7 Tage</p>
              <p className="stat-number">{stats.totals.active7Days}</p>
            </section>
            <section className="card usage-kpi">
              <p className="eyebrow">Aktiv · 30 Tage</p>
              <p className="stat-number">{stats.totals.active30Days}</p>
            </section>
            <section className="card usage-kpi">
              <p className="eyebrow">Aktiv · 12 Monate</p>
              <p className="stat-number">{stats.totals.active12Months}</p>
            </section>
          </div>
          <p className="meta">
            Aktiv heißt: zuletzt in der App gesehen oder ein Training geloggt bzw. geändert.
          </p>

          <section className="stat-block">
            <p className="eyebrow">Nutzer ({stats.users.length})</p>
            {stats.users.length === 0 ? (
              <p className="meta">Noch keine Nutzer.</p>
            ) : (
              <ul className="usage-users">
                {stats.users.map((user) => (
                  <li key={user.username} className="card usage-user">
                    <p className="usage-user-name">{user.username}</p>
                    {user.displayName && user.displayName !== user.username ? (
                      <p className="usage-user-display">{user.displayName}</p>
                    ) : null}
                    <dl className="usage-user-meta">
                      <div>
                        <dt>Registriert</dt>
                        <dd>{formatDateTime(user.signedUpAt)}</dd>
                      </div>
                      <div>
                        <dt>Letzte Aktivität</dt>
                        <dd>{formatDateTime(user.lastActivityAt)}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            )}
            <p className="meta">Sortiert nach letzter Aktivität. Zeiten in deutscher Zeit.</p>
          </section>
        </>
      ) : (
        <p className="error">Die Datenbank ist gerade nicht erreichbar.</p>
      )}
    </>
  );
}
