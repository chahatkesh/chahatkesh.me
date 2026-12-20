import { toUtcDayStart } from "~/lib/gym";

const shortDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
});
const weekday = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
});

export function formatDay(date: string) {
  return shortDate.format(toUtcDayStart(date));
}

export function formatWeekday(date: string) {
  return weekday.format(toUtcDayStart(date));
}

export function percent(rate: number) {
  return `${Math.round(rate * 100)}%`;
}

export function ProgressRing({
  done,
  active,
}: {
  done: number;
  active: number;
}) {
  const rate = active ? done / active : 0;
  return (
    <div className="relative grid size-16 shrink-0 place-items-center sm:size-20">
      <svg
        viewBox="0 0 40 40"
        className="absolute inset-0 -rotate-90 fill-none"
        strokeWidth="3.5"
        aria-hidden
      >
        <circle cx="20" cy="20" r="18" className="stroke-muted" />
        <circle
          cx="20"
          cy="20"
          r="18"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 * (1 - rate)}
          strokeLinecap={done ? "round" : "butt"}
          className="stroke-brand motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300"
        />
      </svg>
      <span className="text-sm font-semibold tabular-nums sm:text-base">
        {active ? percent(rate) : "—"}
      </span>
    </div>
  );
}
