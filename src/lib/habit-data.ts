import { toUtcDayStart } from "~/lib/gym";
import { analysisStart } from "~/lib/habit-analysis";
import { GYM_HABIT_START } from "~/lib/habits";
import dbConnect from "~/lib/mongodb";
import Habit from "~/models/habit";
import Workout from "~/models/workout";

/** Keep one Gym habit per admin account, starting 1 July 2026 and ongoing. */
export async function ensureGymHabit(owner: string) {
  await Habit.updateOne(
    { owner, source: "gym" },
    {
      $setOnInsert: {
        owner,
        name: "Gym",
        startedOn: GYM_HABIT_START,
        endedOn: null,
        source: "gym",
        completedDays: [],
      },
    },
    { upsert: true },
  );
}

export async function getHabitHistory(
  owner: string,
  today: string,
  windowDays?: number,
) {
  if (!(await dbConnect())) throw new Error("Database unavailable");
  await ensureGymHabit(owner);

  const records = await Habit.find({ owner, startedOn: { $lte: today } })
    .sort({ _id: 1 })
    .lean();
  const from = analysisStart(records, today, windowDays);
  const workouts = await Workout.find({
    date: { $gte: toUtcDayStart(from), $lte: toUtcDayStart(today) },
  })
    .select("date isRestDay groups")
    .lean();

  return {
    habits: records.map((record) => ({ ...record, id: record._id.toString() })),
    workouts,
    from,
    today,
  };
}
