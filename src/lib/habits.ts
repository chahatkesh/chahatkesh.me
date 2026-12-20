import { addDays, toIsoDay, toUtcDayStart } from "~/lib/gym";

type HabitRange = {
  startedOn: string;
  endedOn?: string | null;
  archivedOn?: string | null;
};

/** Inclusive last day. Older records used an exclusive archive date. */
export function habitEndedOn(habit: HabitRange) {
  if (habit.endedOn) return habit.endedOn;
  if (habit.archivedOn) {
    return toIsoDay(addDays(toUtcDayStart(habit.archivedOn), -1));
  }
  return null;
}

/** Inclusive YYYY-MM-DD range. A missing end date means the habit stays open. */
export function habitActiveOn(habit: HabitRange, date: string) {
  const endedOn = habitEndedOn(habit);
  return habit.startedOn <= date && (!endedOn || endedOn >= date);
}

export function habitStatus(habit: HabitRange, today: string) {
  if (habit.startedOn > today) return "Upcoming" as const;
  const endedOn = habitEndedOn(habit);
  if (endedOn && endedOn < today) return "Ended" as const;
  return "Active" as const;
}

export const GYM_HABIT_START = "2026-07-01";

export function isGymHabit(habit: { source?: string | null }) {
  return habit.source === "gym";
}

/** A logged workout or an intentional rest day counts. Unlogged days do not. */
export function gymLoggedOn(
  workout?: {
    isRestDay?: boolean;
    groups?: unknown[];
  } | null,
) {
  return Boolean(workout && (workout.isRestDay || workout.groups?.length));
}
