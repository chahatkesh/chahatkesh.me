import { notFound } from "next/navigation";
import { AdminPageHeader, HabitsAdminNav } from "~/components/admin";
import { getSession } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { ensureGymHabit } from "~/lib/habit-data";
import { habitEndedOn, isGymHabit } from "~/lib/habits";
import dbConnect from "~/lib/mongodb";
import Habit from "~/models/habit";
import { HabitList, type HabitListItem } from "./habit-list";

const BREADCRUMBS = [
  { name: "Admin", url: "/admin" },
  { name: "Habits", url: "/admin/habits" },
  { name: "List", url: "/admin/habits/list" },
];

export default async function HabitListPage() {
  const session = await getSession();
  if (!session) notFound();
  if (!(await dbConnect())) throw new Error("Database unavailable");
  await ensureGymHabit(session.userId);

  const habits = await Habit.find({ owner: session.userId })
    .sort({ startedOn: -1, _id: 1 })
    .lean();

  const items: HabitListItem[] = habits.map((habit) => ({
    id: habit._id.toString(),
    name: habit.name,
    startedOn: habit.startedOn,
    endedOn: habitEndedOn(habit),
    locked: isGymHabit(habit),
  }));

  return (
    <div className="space-y-8">
      <AdminPageHeader
        breadcrumbs={BREADCRUMBS}
        title="Habit List"
        subtitle="Add a habit and the dates it should appear on the daily tracker."
      />
      <HabitsAdminNav active="list" />
      <HabitList habits={items} today={todayGymDate()} />
    </div>
  );
}
