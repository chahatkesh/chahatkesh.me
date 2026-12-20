import "server-only";

import type {
  WatchMediaType,
  WatchSearchResult,
  WatchTitleSnapshot,
} from "~/types/watch";

const TMDB_BASE = "https://api.themoviedb.org/3";

type TmdbSearchHit = {
  id?: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
};

type TmdbEpisode = {
  runtime?: number | null;
};

type TmdbSeasonSummary = {
  season_number?: number;
  episode_count?: number;
};

type TmdbTitleDetails = {
  id?: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
  runtime?: number | null;
  seasons?: TmdbSeasonSummary[] | null;
  last_episode_to_air?: TmdbEpisode | null;
};

export class TmdbConfigError extends Error {
  constructor() {
    super("TMDB_API_KEY is not configured");
    this.name = "TmdbConfigError";
  }
}

export class TmdbRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "TmdbRequestError";
    this.status = status;
  }
}

function getTmdbApiKey(): string {
  const key = process.env.TMDB_API_KEY?.trim();
  if (!key) throw new TmdbConfigError();
  return key;
}

function yearFromDate(value: string | undefined): string {
  if (!value) return "";
  const year = value.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "";
}

function positiveMinutes(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value);
}

function medianMinutes(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[middle - 1] + sorted[middle]) / 2);
  }
  return sorted[middle];
}

/** Sum every episode across every season. Episodes without a runtime use the typical known length. */
async function seriesRuntime(
  tmdbId: number,
  details: TmdbTitleDetails,
): Promise<number> {
  const seasons = (details.seasons ?? []).filter(
    (season): season is TmdbSeasonSummary & { season_number: number } =>
      typeof season.season_number === "number",
  );

  const loaded = await Promise.all(
    seasons.map(async (season) => {
      try {
        const payload = await tmdbFetch<{ episodes?: TmdbEpisode[] }>(
          `/tv/${tmdbId}/season/${season.season_number}`,
        );
        return payload.episodes ?? [];
      } catch (error) {
        if (!(error instanceof TmdbRequestError)) throw error;
        return Array.from({ length: season.episode_count ?? 0 }, () => ({
          runtime: null,
        }));
      }
    }),
  );

  const episodes = loaded.flat();
  const known = episodes
    .map((episode) => positiveMinutes(episode.runtime))
    .filter((minutes) => minutes > 0);
  const missing = episodes.length - known.length;
  if (known.length === 0) {
    return positiveMinutes(details.last_episode_to_air?.runtime);
  }

  const typical = medianMinutes(known);
  return known.reduce((sum, minutes) => sum + minutes, 0) + missing * typical;
}

function mapSearchHit(hit: TmdbSearchHit): WatchSearchResult | null {
  if (hit.media_type !== "movie" && hit.media_type !== "tv") return null;
  if (typeof hit.id !== "number") return null;

  const title = (hit.media_type === "tv" ? hit.name : hit.title)?.trim();
  if (!title) return null;

  return {
    tmdbId: hit.id,
    mediaType: hit.media_type,
    title,
    year: yearFromDate(
      hit.media_type === "tv" ? hit.first_air_date : hit.release_date,
    ),
    posterPath: hit.poster_path ?? "",
    overview: hit.overview?.trim() ?? "",
  };
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", getTmdbApiKey());
  url.searchParams.set("include_adult", "false");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new TmdbRequestError(
      `TMDB request failed (${response.status})`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

export async function searchTmdbTitles(
  query: string,
): Promise<WatchSearchResult[]> {
  const payload = await tmdbFetch<{ results?: TmdbSearchHit[] }>(
    "/search/multi",
    { query, page: "1" },
  );

  return (payload.results ?? [])
    .map(mapSearchHit)
    .filter((item): item is WatchSearchResult => item !== null)
    .slice(0, 12);
}

export async function getTmdbTitle(
  mediaType: WatchMediaType,
  tmdbId: number,
): Promise<WatchTitleSnapshot> {
  const details = await tmdbFetch<TmdbTitleDetails>(`/${mediaType}/${tmdbId}`);
  const title = (mediaType === "tv" ? details.name : details.title)?.trim();

  if (!title || typeof details.id !== "number") {
    throw new TmdbRequestError("Title not found", 404);
  }

  const runtime =
    mediaType === "tv"
      ? await seriesRuntime(details.id, details)
      : positiveMinutes(details.runtime);

  return {
    tmdbId: details.id,
    mediaType,
    title,
    year: yearFromDate(
      mediaType === "tv" ? details.first_air_date : details.release_date,
    ),
    posterPath: details.poster_path ?? "",
    overview: details.overview?.trim() ?? "",
    runtime,
  };
}
