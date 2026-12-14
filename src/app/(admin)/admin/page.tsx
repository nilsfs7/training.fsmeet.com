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
                    <a
                      className="usage-user-link"
                      href={user.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${user.username}: öffentliches FSMeet-Profil öffnen`}
                    >
                      <span className="usage-user-text">
                        <span className="usage-user-name">{user.username}</span>
                        {user.displayName && user.displayName !== user.username ? (
                          <span className="usage-user-display">{user.displayName}</span>
                        ) : null}
                      </span>
                      <svg className="usage-user-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                      </svg>
                    </a>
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
      <form action="/api/auth/logout" method="post" className="admin-logout">
        <button className="button" type="submit">
          Abmelden
        </button>
      </form>
    </>
  );
}
