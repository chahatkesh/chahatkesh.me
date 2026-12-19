import { notFound } from "next/navigation";
import { AdminPageHeader, HabitsAdminNav } from "~/components/admin";
import { getSession } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { buildHabitAnalysis } from "~/lib/habit-analysis";
import { getHabitHistory } from "~/lib/habit-data";
import { HabitTracker } from "./habit-tracker";

const BREADCRUMBS = [
  { name: "Admin", url: "/admin" },
  { name: "Habits", url: "/admin/habits" },
];

export default async function HabitsPage() {
  const session = await getSession();
  if (!session) notFound();

  const today = todayGymDate();
  const week = buildHabitAnalysis(
    await getHabitHistory(session.userId, today, 7),
  );

  return (
    <div className="space-y-4 pb-10 sm:space-y-6">
      <AdminPageHeader
        breadcrumbs={BREADCRUMBS}
        title="Habits"
        subtitle="Check in today or tap a day to look back."
      />
      <HabitsAdminNav active="track" />
      <HabitTracker key={today} week={week} />
    </div>
  );
}
