import type { WatchMediaType } from "~/types/watch";

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export function watchPosterUrl(
  posterPath: string | null | undefined,
  size: "w185" | "w342" | "w500" = "w500",
): string | null {
  if (!posterPath) return null;
  const path = posterPath.startsWith("/") ? posterPath : `/${posterPath}`;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function watchMediaLabel(mediaType: WatchMediaType): string {
  return mediaType === "tv" ? "Series" : "Movie";
}

const WATCH_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WATCH_MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** Current local month as `YYYY-MM`, for the admin month picker. */
export function currentWatchMonth(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

function watchMonthMatch(value: string) {
  return WATCH_MONTH_PATTERN.exec(value.trim());
}

/** Year from `YYYY-MM`, or an empty string when the value is not a month. */
export function watchYear(value: string): string {
  return watchMonthMatch(value)?.[1] ?? "";
}

/** Keep list order and split it into watched-year sections. */
export function groupWatchItemsByYear<T extends { watchedMonth: string }>(
  items: T[],
) {
  const groups: { year: string; items: T[] }[] = [];

  for (const item of items) {
    const year = watchYear(item.watchedMonth) || "Unknown";
    const current = groups[groups.length - 1];

    if (current?.year === year) {
      current.items.push(item);
    } else {
      groups.push({ year, items: [item] });
    }
  }

  return groups;
}

/** Turn `YYYY-MM` into "December 2026". */
export function formatWatchMonth(value: string): string {
  const match = watchMonthMatch(value);
  if (!match) return value;
  const monthName = WATCH_MONTH_NAMES[Number(match[2]) - 1];
  return `${monthName} ${match[1]}`;
}

/** Three-letter month from `YYYY-MM`, or an empty string when the value is not a month. */
export function formatWatchMonthShort(value: string): string {
  const match = watchMonthMatch(value);
  if (!match) return "";
  return WATCH_MONTH_NAMES[Number(match[2]) - 1].slice(0, 3);
}

/** `148` minutes becomes "2h 28m". */
export function formatWatchRuntime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours > 0 && remainder > 0) return `${hours}h ${remainder}m`;
  if (hours > 0) return `${hours}h`;
  return `${remainder}m`;
}

export function serializeWatchItem(item: {
  _id: { toString(): string } | string;
  tmdbId: number;
  mediaType: WatchMediaType;
  title: string;
  year?: string;
  posterPath?: string;
  overview?: string;
  runtime?: number;
  watchedMonth: string;
  watchedInTheatre?: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}) {
  return {
    _id: String(item._id),
    tmdbId: item.tmdbId,
    mediaType: item.mediaType,
    title: item.title,
    year: item.year ?? "",
    posterPath: item.posterPath ?? "",
    overview: item.overview ?? "",
    runtime:
      typeof item.runtime === "number" && item.runtime > 0
        ? Math.round(item.runtime)
        : 0,
    watchedMonth: item.watchedMonth,
    watchedInTheatre: Boolean(item.watchedInTheatre),
    createdAt:
      item.createdAt instanceof Date
        ? item.createdAt.toISOString()
        : item.createdAt,
    updatedAt:
      item.updatedAt instanceof Date
        ? item.updatedAt.toISOString()
        : item.updatedAt,
  };
}
