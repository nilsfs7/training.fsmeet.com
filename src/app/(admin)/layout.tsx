import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { COOKIE, openSession } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Admin area: own frame without the diary navigation. Not signed in -> /login, signed-in non-admin -> 404. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const session = await openSession(jar.get(COOKIE)?.value);
  if (!session) redirect("/login");
  if (!isAdmin(session)) notFound();
  return <div className="app-frame admin-frame">{children}</div>;
}
