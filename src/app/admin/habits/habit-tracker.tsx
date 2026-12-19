"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Minus } from "lucide-react";
import { todayGymDate } from "~/lib/gym";
import {
  dailyTotals,
  type HabitAnalysis,
  type HabitAnalysisRow,
} from "~/lib/habit-analysis";
import { cn } from "~/lib/utils";
import { changeHabit } from "./actions";
import {
  formatDay,
  formatWeekday,
  percent,
  ProgressRing,
} from "./habit-progress";

type Change = Extract<Parameters<typeof changeHabit>[0], { type: "check" }>;

function HabitRow({
  habit,
  done,
  onToggle,
}: {
  habit: HabitAnalysisRow;
  done: boolean;
  onToggle?: (checked: boolean) => void;
}) {
  const row = cn(
    "group relative flex min-h-14 items-center gap-3 rounded-lg border px-4 py-3 text-[15px] transition-colors",
    done ? "border-brand/20 bg-brand/5" : "border-border",
    onToggle &&
      !habit.fromGym &&
      "cursor-pointer hover:border-brand/60 active:bg-brand/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
  );
  const name = (
    <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">
      {habit.name}
    </span>
  );

  if (!onToggle) {
    return (
      <div className={row}>
        {done ? (
          <Check className="size-5 shrink-0 text-brand" />
        ) : (
          <Minus className="size-5 shrink-0 text-muted-foreground" />
        )}
        {name}
        <span className="text-sm text-muted-foreground">
          {done ? "Done" : "Missed"}
        </span>
      </div>
    );
  }

  return (
    <label className={row}>
      <input
        type="checkbox"
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
        checked={done}
        disabled={habit.fromGym}
        title={habit.fromGym ? "Updated from your workout log" : undefined}
        onChange={(event) => onToggle(event.target.checked)}
      />
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border transition-colors",
          done
            ? "border-brand bg-brand text-brand-foreground"
            : "border-muted-foreground/60 text-transparent",
          !habit.fromGym && "group-hover:border-brand",
        )}
      >
        <Check className="size-4" strokeWidth={3} />
      </span>
      {name}
    </label>
  );
}

export function HabitTracker({ week }: { week: HabitAnalysis }) {
  const router = useRouter();
  const { days, to: today } = week;
  const [selected, setSelected] = useState(days.length - 1);
  const [hideDone, setHideDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [items, setCheck] = useOptimistic(
    week.habits,
    (current, change: Change) =>
      current.map((habit) => {
        if (habit.id !== change.id) return habit;
        const marks = habit.marks.slice();
        marks[marks.length - 1] = change.done ? "done" : "missed";
        return { ...habit, marks };
      }),
  );
  const isToday = days[selected] === today;
  const totals = days.map((_, index) => dailyTotals(items, index));
  const { done, active } = totals[selected];
  const visible = items.filter(
    ({ marks }) =>
      marks[selected] !== "inactive" &&
      !(isToday && hideDone && marks[selected] === "done"),
  );

  useEffect(() => {
    const refresh = () => router.refresh();
    const timer = window.setInterval(() => {
      if (todayGymDate() !== today && !document.hidden) refresh();
    }, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [router, today]);

  function save(change: Change) {
    if (change.day !== today) return;
    setError("");
    startTransition(async () => {
      setCheck(change);
      try {
        const message = await changeHabit(change);
        if (message) setError(message);
      } catch {
        setError("Couldn’t save. Please try again.");
      }
    });
  }

  return (
    <div data-clarity-mask="true" className="space-y-4">
      <section
        aria-label="Last seven days"
        className="grid items-center gap-4 rounded-lg border p-3.5 sm:p-5 md:grid-cols-[2fr_3fr] md:gap-6"
      >
        <div className="flex items-center gap-4" role="status">
          <ProgressRing done={done} active={active} />
          <div>
            <p className="text-sm text-muted-foreground">
              {isToday ? "Today" : formatWeekday(days[selected])} ·{" "}
              {formatDay(days[selected])}
            </p>
            <p className="mt-0.5 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {!active
                ? "No habits"
                : done === active
                  ? "All done!"
                  : `${done} of ${active} done`}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-0.5 sm:gap-2">
          {days.map((date, index) => {
            const day = totals[index];
            const label = date === today ? "Today" : formatWeekday(date);
            const description = `${label}, ${formatDay(date)}: ${day.active ? `${day.done} of ${day.active} done` : "No habits"}`;
            return (
              <button
                key={date}
                type="button"
                aria-label={description}
                title={description}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "el-focus-styles flex flex-col items-center gap-2 rounded-lg py-2 text-xs transition-colors",
                  index === selected
                    ? "bg-brand/10 font-medium text-brand ring-1 ring-inset ring-brand/40"
                    : "text-muted-foreground hover:bg-muted/50",
                )}
              >
                <span className="flex h-10 w-4 items-end overflow-hidden rounded bg-muted sm:h-12 sm:w-5">
                  <span
                    className="w-full rounded-sm bg-brand motion-safe:transition-[height]"
                    style={{ height: percent(day.rate) }}
                  />
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Daily checklist" className="space-y-2">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <h2 className="font-medium">
            {isToday ? "Today’s habits" : "History"}
            {pending && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                Saving…
              </span>
            )}
          </h2>
          {isToday ? (
            active > 0 && (
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <input
                  type="checkbox"
                  checked={hideDone}
                  onChange={(event) => setHideDone(event.target.checked)}
                  className="size-4 accent-brand"
                />
                Hide done
              </label>
            )
          ) : (
            <button
              type="button"
              onClick={() => setSelected(days.length - 1)}
              className="el-focus-styles flex min-h-11 items-center gap-1 text-sm text-brand hover:underline"
            >
              Back to today <ChevronRight className="size-4" />
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <ul className="grid gap-2.5 md:grid-cols-2">
          {visible.map((habit) => (
            <li key={habit.id} className="grid min-w-0">
              <HabitRow
                habit={habit}
                done={habit.marks[selected] === "done"}
                onToggle={
                  isToday
                    ? (checked) =>
                        save({
                          type: "check",
                          id: habit.id,
                          day: today,
                          done: checked,
                        })
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
        {!visible.length && (
          <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            {!isToday ? (
              "No habits scheduled for this day."
            ) : active ? (
              "Nothing left for today."
            ) : (
              <>
                No habits scheduled today.{" "}
                <Link
                  href="/admin/habits/list"
                  className="text-brand hover:underline"
                >
                  Add a habit
                </Link>
              </>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
