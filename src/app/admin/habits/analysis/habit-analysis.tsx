"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  dailyTotals,
  type HabitAnalysis,
  type HabitDayMark,
} from "~/lib/habit-analysis";
import { cn } from "~/lib/utils";
import { formatDay, formatWeekday, percent } from "../habit-progress";

function markClass(mark: HabitDayMark) {
  if (mark === "done") return "bg-brand";
  if (mark === "missed") return "bg-muted-foreground/40";
  return "border border-border";
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">
        {value}
      </dd>
    </div>
  );
}

export function HabitAnalysisView({
  days,
  habits,
}: Pick<HabitAnalysis, "days" | "habits">) {
  const [selected, setSelected] = useState(days.length - 1);
  const totals = days.map((_, i) => dailyTotals(habits, i));
  const done = totals.reduce((sum, day) => sum + day.done, 0);
  const active = totals.reduce((sum, day) => sum + day.active, 0);
  const tracked = totals.filter((day) => day.active > 0);
  const perfect = tracked.filter((day) => day.done === day.active).length;
  const day = totals[selected];
  const date = days[selected];
  const dateLabel = `${selected === days.length - 1 ? "Today" : formatWeekday(date)}, ${formatDay(date)}`;
  const dayLabel = day.active
    ? `${day.done} of ${day.active} done`
    : "No habits";
  const arrowClass =
    "el-focus-styles grid size-11 shrink-0 place-items-center rounded-lg hover:bg-muted disabled:pointer-events-none disabled:opacity-30";

  // A single slider per chart keeps narrow bars usable by touch and keyboard.
  function daySlider(label: string, value: string) {
    return (
      <input
        type="range"
        min={0}
        max={days.length - 1}
        value={selected}
        aria-label={label}
        aria-valuetext={`${dateLabel}: ${value}`}
        onChange={(event) => setSelected(event.target.valueAsNumber)}
        onClick={(event) => {
          // Map taps to whole bars, independent of the browser's native thumb width.
          const { left, width } = event.currentTarget.getBoundingClientRect();
          const index = Math.floor(
            ((event.clientX - left) / width) * days.length,
          );
          if (index >= 0 && index < days.length) setSelected(index);
        }}
        className="absolute inset-x-0 top-1/2 h-full min-h-11 w-full -translate-y-1/2 cursor-ew-resize opacity-0"
      />
    );
  }

  if (!habits.length) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
        No habit history yet.{" "}
        <Link href="/admin/habits/list" className="text-brand hover:underline">
          Manage habits
        </Link>
      </p>
    );
  }

  return (
    <div data-clarity-mask="true" className="space-y-7">
      <section aria-label="Daily completion" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-medium">Daily completion</h2>
          <span className="text-sm text-muted-foreground">
            Last {days.length} days
          </span>
        </div>
        <div className="rounded-lg border px-3 pt-5 sm:px-6 sm:pt-6">
          <dl className="grid grid-cols-3 divide-x">
            <Stat
              label="Completion"
              value={active ? percent(done / active) : "—"}
            />
            <Stat label="Check-ins" value={`${done}/${active}`} />
            <Stat label="Perfect days" value={`${perfect}/${tracked.length}`} />
          </dl>
          <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-2 gap-y-2 text-xs tabular-nums text-muted-foreground sm:gap-x-4">
            <div
              className="-my-2 flex flex-col justify-between text-right"
              aria-hidden
            >
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>
            <div className="relative flex h-32 border-y has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:h-40">
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed" />
              {totals.map((entry, i) => (
                <div
                  key={days[i]}
                  className={cn(
                    "relative flex min-w-0 flex-1 items-end justify-center",
                    selected === i && "bg-brand/15",
                  )}
                >
                  <span
                    className={cn(
                      "w-[75%] max-w-10 rounded-t-sm bg-brand/70",
                      selected === i && "bg-brand",
                    )}
                    style={{ height: percent(entry.rate) }}
                  />
                  {selected === i && (
                    <span className="absolute -bottom-1 size-2 rounded-full bg-brand" />
                  )}
                </div>
              ))}
              {daySlider("Inspect a day", dayLabel)}
            </div>
            <div className="col-start-2 flex justify-between">
              <span>{formatDay(days[0])}</span>
              <span>{formatDay(days[Math.floor(days.length / 2)])}</span>
              <span>{formatDay(days[days.length - 1])}</span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-1 border-t py-1">
            <button
              type="button"
              className={arrowClass}
              aria-label="Previous day"
              onClick={() => setSelected(selected - 1)}
              disabled={selected === 0}
            >
              <ChevronLeft className="size-5" />
            </button>
            <p
              role="status"
              className="flex flex-wrap justify-center gap-x-3 text-sm tabular-nums"
            >
              <span>{dateLabel}</span>
              <span className="text-muted-foreground">{dayLabel}</span>
            </p>
            <button
              type="button"
              className={arrowClass}
              aria-label="Next day"
              onClick={() => setSelected(selected + 1)}
              disabled={selected === days.length - 1}
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Habit breakdown" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium">By habit</h2>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            {(["done", "missed", "inactive"] as const).map((mark) => (
              <span key={mark} className="flex items-center gap-1.5 capitalize">
                <span className={cn("size-2.5 rounded-sm", markClass(mark))} />
                {mark === "missed" ? "Not done" : mark}
              </span>
            ))}
          </div>
        </div>
        <ul className="space-y-3">
          {habits.map((habit) => {
            const { marks } = habit;
            const status =
              habit.marks[selected] === "missed" && selected === days.length - 1
                ? "pending"
                : habit.marks[selected];
            const completed = marks.filter((mark) => mark === "done").length;
            const scheduled = marks.filter(
              (mark) => mark !== "inactive",
            ).length;
            return (
              <li
                key={habit.id}
                className="space-y-3 rounded-lg border p-3.5 sm:p-4"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="min-w-0 font-medium [overflow-wrap:anywhere]">
                    {habit.name}
                  </h3>
                  {scheduled ? (
                    <span className="shrink-0 text-sm font-medium tabular-nums text-brand">
                      {percent(completed / scheduled)}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="relative flex gap-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:gap-1">
                  {marks.map((mark, i) => (
                    <span
                      key={days[i]}
                      className={cn(
                        "h-3 min-w-0 flex-1 rounded-sm sm:h-4",
                        markClass(mark),
                      )}
                    />
                  ))}
                  {daySlider(`Inspect ${habit.name}`, status)}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-muted-foreground sm:gap-x-6 sm:text-sm">
                  <span>
                    Streak{" "}
                    <span className="text-foreground">
                      {habit.currentStreak}d
                    </span>
                  </span>
                  <span>
                    Best{" "}
                    <span className="text-foreground">{habit.bestStreak}d</span>
                  </span>
                  <span>
                    All time{" "}
                    <span className="text-foreground">
                      {habit.active ? percent(habit.rate) : "—"}
                    </span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
