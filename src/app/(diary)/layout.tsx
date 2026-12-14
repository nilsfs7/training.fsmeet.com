import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FeelingInputProvider } from "@/components/feeling-input";
import { Shell } from "@/components/shell";
import { isAdmin } from "@/lib/admin";
import { readAccountSettings } from "@/lib/account";
import { COOKIE, openSession } from "@/lib/session";
import { touchLastSeen } from "@/lib/usage";
import { defaultCategories, type DurationUnit, type FeelingInput, type UserCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DiaryLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const session = await openSession(jar.get(COOKIE)?.value);
  if (!session) redirect("/login");
  // Admins (e.g. fsmeet) never use the diary; they go straight to the usage statistics.
  if (isAdmin(session)) redirect("/admin");
  await touchLastSeen(session.uid);
  let feelingInput: FeelingInput = "emoji";
  let durationUnit: DurationUnit = "hours";
  let categories: UserCategory[] = defaultCategories();
  let homeDays = 7;
  let confirmed = false;
  try {
    const settings = await readAccountSettings(session.uid);
    feelingInput = settings.feelingInput;
    durationUnit = settings.durationUnit;
    categories = settings.categories;
    homeDays = settings.homeDays;
    confirmed = true;
  } catch (error) {
    console.error(error);
  }
  return (
    <Shell name={session.name}>
      <FeelingInputProvider initial={feelingInput} durationUnit={durationUnit} categories={categories} homeDays={homeDays} confirmed={confirmed}>
        {children}
      </FeelingInputProvider>
    </Shell>
  );
}
