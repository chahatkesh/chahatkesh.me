import { addDays, toIsoDay, toUtcDayStart } from "~/lib/gym";
import {
  gymLoggedOn,
  habitActiveOn,
  habitEndedOn,
  isGymHabit,
} from "~/lib/habits";

type AnalysisHabit = {
  id: string;
  name: string;
  startedOn: string;
  endedOn?: string | null;
  archivedOn?: string | null;
  completedDays: string[];
  source?: string | null;
};

type WorkoutDay = {
  date: Date | string;
  isRestDay?: boolean;
  groups?: unknown[];
};

export type HabitDayMark = "done" | "missed" | "inactive";

export type HabitAnalysisRow = {
  id: string;
  name: string;
  fromGym: boolean;
  done: number;
  active: number;
  rate: number;
  currentStreak: number;
  bestStreak: number;
  marks: HabitDayMark[];
};

export type HabitAnalysis = {
  from: string;
  to: string;
  days: string[];
  rate: number;
  done: number;
  active: number;
  perfectDays: number;
  trackedDays: number;
  currentStreak: number;
  bestStreak: number;
  habits: HabitAnalysisRow[];
};

function rangeOf(habit: AnalysisHabit) {
  return { ...habit, endedOn: habitEndedOn(habit) };
}

function eachDay(from: string, to: string) {
  const days: string[] = [];
  let cursor = toUtcDayStart(from);
  const end = toUtcDayStart(to);
  while (cursor <= end) {
    days.push(toIsoDay(cursor));
    cursor = addDays(cursor, 1);
  }
  return days;
}

function loggedDays(workouts: WorkoutDay[]) {
  return new Set(
    workouts
      .filter(gymLoggedOn)
      .map((workout) =>
        typeof workout.date === "string"
          ? workout.date.slice(0, 10)
          : toIsoDay(workout.date),
      ),
  );
}

function streakFrom(marks: HabitDayMark[]) {
  let best = 0;
  let run = 0;
  for (const mark of marks) {
    run = mark === "done" ? run + 1 : 0;
    best = Math.max(best, run);
  }

  // An unfinished today can still extend yesterday's streak.
  let current = 0;
  const end = marks.length - (marks.at(-1) === "missed" ? 2 : 1);
  for (let i = end; marks[i] === "done"; i--) current++;
  return { current, best };
}

export function dailyTotals(rows: HabitAnalysisRow[], index: number) {
  let active = 0;
  let done = 0;
  for (const row of rows) {
    if (row.marks[index] !== "inactive") active++;
    if (row.marks[index] === "done") done++;
  }
  return { active, done, rate: active ? done / active : 0 };
}

export function buildHabitAnalysis({
  habits,
  workouts,
  today,
  from,
}: {
  habits: AnalysisHabit[];
  workouts: WorkoutDay[];
  today: string;
  from: string;
}): HabitAnalysis {
  const start = from > today ? today : from;
  const days = eachDay(start, today);
  const gymDays = loggedDays(workouts);
  const ranged = habits.map((habit) => ({ habit, range: rangeOf(habit) }));

  const rows: HabitAnalysisRow[] = ranged.map(({ habit, range }) => {
    const fromGym = isGymHabit(habit);
    const completed = fromGym ? gymDays : new Set(habit.completedDays);
    const marks = days.map<HabitDayMark>((date) => {
      if (!habitActiveOn(range, date)) return "inactive";
      return completed.has(date) ? "done" : "missed";
    });
    const active = marks.filter((mark) => mark !== "inactive").length;
    const done = marks.filter((mark) => mark === "done").length;
    const streaks = streakFrom(marks);
    return {
      id: habit.id,
      name: habit.name,
      fromGym,
      done,
      active,
      rate: active ? done / active : 0,
      currentStreak: streaks.current,
      bestStreak: streaks.best,
      marks,
    };
  });

  const dayHits = days.map<HabitDayMark>((_, index) => {
    const { active, done } = dailyTotals(rows, index);
    if (!active) return "inactive";
    return done === active ? "done" : "missed";
  });
  const trackedDays = dayHits.filter((hit) => hit !== "inactive").length;
  const perfectDays = dayHits.filter((hit) => hit === "done").length;
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const active = rows.reduce((sum, row) => sum + row.active, 0);
  const perfectStreak = streakFrom(dayHits);

  return {
    from: start,
    to: today,
    days,
    rate: active ? done / active : 0,
    done,
    active,
    perfectDays,
    trackedDays,
    currentStreak: perfectStreak.current,
    bestStreak: perfectStreak.best,
    habits: rows,
  };
}

export const HABIT_ANALYSIS_DAYS = 30;

export function visibleHabitAnalysis(
  history: {
    habits: AnalysisHabit[];
    workouts: WorkoutDay[];
    today: string;
    from: string;
  },
  today: string,
): HabitAnalysis {
  const earliest = analysisStart(history.habits, today, HABIT_ANALYSIS_DAYS);
  const all = buildHabitAnalysis({
    ...history,
    from: history.from < earliest ? history.from : earliest,
  });

  return {
    ...all,
    days: all.days.slice(-HABIT_ANALYSIS_DAYS),
    habits: all.habits.map((habit) => ({
      ...habit,
      marks: habit.marks.slice(-HABIT_ANALYSIS_DAYS),
    })),
  };
}

export function analysisStart(
  habits: Array<{ startedOn: string }>,
  today: string,
  windowDays?: number,
) {
  if (windowDays) {
    return toIsoDay(addDays(toUtcDayStart(today), 1 - windowDays));
  }
  const earliest = habits.reduce(
    (min, habit) => (habit.startedOn < min ? habit.startedOn : min),
    today,
  );
  return earliest;
}
