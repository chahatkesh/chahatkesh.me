import { notFound } from "next/navigation";
import { AdminPageHeader, HabitsAdminNav } from "~/components/admin";
import { getSession } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { analysisStart, buildHabitAnalysis } from "~/lib/habit-analysis";
import { getHabitHistory } from "~/lib/habit-data";
import { HabitAnalysisView } from "./habit-analysis";

const ANALYSIS_DAYS = 30;

const BREADCRUMBS = [
  { name: "Admin", url: "/admin" },
  { name: "Habits", url: "/admin/habits" },
  { name: "Analysis", url: "/admin/habits/analysis" },
];

export default async function HabitAnalysisPage() {
  const session = await getSession();
  if (!session) notFound();

  const today = todayGymDate();
  const history = await getHabitHistory(session.userId, today);
  const earliest = analysisStart(history.habits, today, ANALYSIS_DAYS);
  // Keep lifetime rates and streaks, but only send the visible history.
  const all = buildHabitAnalysis({
    ...history,
    from: history.from < earliest ? history.from : earliest,
  });

  return (
    <div className="space-y-4 pb-10 sm:space-y-6">
      <AdminPageHeader
        breadcrumbs={BREADCRUMBS}
        title="Habit Analysis"
        subtitle="Compare daily progress and habit streaks."
      />
      <HabitsAdminNav active="analysis" />
      <HabitAnalysisView
        days={all.days.slice(-ANALYSIS_DAYS)}
        habits={all.habits.map((habit) => ({
          ...habit,
          marks: habit.marks.slice(-ANALYSIS_DAYS),
        }))}
      />
    </div>
  );
}
