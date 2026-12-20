import { notFound } from "next/navigation";
import { AdminPageHeader, HabitsAdminNav } from "~/components/admin";
import { getSession } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { visibleHabitAnalysis } from "~/lib/habit-analysis";
import { getHabitHistory } from "~/lib/habit-data";
import { HabitAnalysisView } from "./habit-analysis";

const BREADCRUMBS = [
  { name: "Admin", url: "/admin" },
  { name: "Habits", url: "/admin/habits" },
  { name: "Analysis", url: "/admin/habits/analysis" },
];

export default async function HabitAnalysisPage() {
  const session = await getSession();
  if (!session) notFound();

  const today = todayGymDate();
  const analysis = visibleHabitAnalysis(
    await getHabitHistory(session.userId, today),
    today,
  );

  return (
    <div className="space-y-4 pb-10 sm:space-y-6">
      <AdminPageHeader
        breadcrumbs={BREADCRUMBS}
        title="Habit Analysis"
        subtitle="Compare daily progress and habit streaks."
      />
      <HabitsAdminNav active="analysis" />
      <HabitAnalysisView days={analysis.days} habits={analysis.habits} />
    </div>
  );
}
