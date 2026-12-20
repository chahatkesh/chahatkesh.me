import { z } from "zod";
import { todayGymDate } from "~/lib/gym";
import { habitActiveOn, habitEndedOn, isGymHabit } from "~/lib/habits";
import dbConnect from "~/lib/mongodb";
import Habit from "~/models/habit";

const id = z.string().regex(/^[a-f0-9]{24}$/);
const name = z.string().trim().min(1).max(100);
const day = z.iso.date();
const range = z
  .object({
    startedOn: day,
    endedOn: z.union([day, z.literal("")]).optional(),
  })
  .refine(
    (value) => !value.endedOn || value.endedOn >= value.startedOn,
    "End date must be on or after the start date.",
  );

export const habitChangeSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("add"),
    name,
    startedOn: day,
    endedOn: z.union([day, z.literal("")]).optional(),
  }),
  z.object({
    type: z.literal("update"),
    id,
    name,
    startedOn: day,
    endedOn: z.union([day, z.literal("")]).optional(),
  }),
  z.object({ type: z.literal("delete"), id }),
  z.object({
    type: z.literal("check"),
    id,
    day,
    done: z.boolean(),
  }),
]);

export const createHabitSchema = z.object({
  name,
  startedOn: day,
  endedOn: z.union([day, z.literal("")]).optional(),
});

export const updateHabitSchema = z.object({
  name,
  startedOn: day,
  endedOn: z.union([day, z.literal("")]).optional(),
});

export const checkHabitSchema = z.object({
  day,
  done: z.boolean(),
});

function endedOn(value?: string) {
  return value ? value : null;
}

export async function applyHabitChange(
  owner: string,
  input: z.infer<typeof habitChangeSchema>,
) {
  const parsed = habitChangeSchema.safeParse(input);
  if (!parsed.success) {
    return (
      parsed.error.issues[0]?.message ??
      "Check the habit details and try again."
    );
  }

  const change = parsed.data;
  const today = todayGymDate();
  if (!(await dbConnect())) return "Database unavailable. Please try again.";

  if (change.type === "add") {
    const dates = range.safeParse(change);
    if (!dates.success) {
      return dates.error.issues[0]?.message ?? "Check the date range.";
    }
    await Habit.create({
      owner,
      name: change.name,
      startedOn: dates.data.startedOn,
      endedOn: endedOn(dates.data.endedOn),
      source: "manual",
    });
    return null;
  }

  if (change.type === "check") {
    if (change.day !== today) return "You can only tick habits for today.";
    const habit = await Habit.findOne({ _id: change.id, owner }).lean();
    if (
      !habit ||
      !habitActiveOn({ ...habit, endedOn: habitEndedOn(habit) }, change.day)
    ) {
      return "This habit isn’t active on that day.";
    }
    if (isGymHabit(habit)) {
      return "Gym is checked from your workout log.";
    }
    await Habit.updateOne(
      { _id: change.id, owner },
      change.done
        ? { $addToSet: { completedDays: change.day } }
        : { $pull: { completedDays: change.day } },
    );
    return null;
  }

  if (change.type === "update") {
    const dates = range.safeParse(change);
    if (!dates.success) {
      return dates.error.issues[0]?.message ?? "Check the date range.";
    }
    const result = await Habit.updateOne(
      { _id: change.id, owner },
      {
        name: change.name,
        startedOn: dates.data.startedOn,
        endedOn: endedOn(dates.data.endedOn),
      },
    );
    if (!result.matchedCount) return "This habit is no longer available.";
    return null;
  }

  const habit = await Habit.findOne({ _id: change.id, owner }).lean();
  if (!habit) return "This habit is no longer available.";
  if (isGymHabit(habit)) {
    return "Gym stays on the list and follows workout logs.";
  }
  await Habit.deleteOne({ _id: change.id, owner });
  return null;
}
