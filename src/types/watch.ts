/**
 * Watch-list types used by admin CRUD and the public /about/watch page.
 */

export type WatchMediaType = "movie" | "tv";

export interface WatchItem {
  _id: string;
  tmdbId: number;
  mediaType: WatchMediaType;
  title: string;
  year: string;
  posterPath: string;
  overview: string;
  /** Total runtime in minutes. For a series, every episode in every season. */
  runtime: number;
  /** Month watched, as `YYYY-MM`. */
  watchedMonth: string;
  watchedInTheatre: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WatchSearchResult {
  tmdbId: number;
  mediaType: WatchMediaType;
  title: string;
  year: string;
  posterPath: string;
  overview: string;
}

/** Saved TMDB snapshot, including runtime in minutes. */
export interface WatchTitleSnapshot extends WatchSearchResult {
  runtime: number;
}

export interface WatchListApiResponse {
  success: boolean;
  data: WatchItem[];
}

export interface WatchItemApiResponse {
  success: boolean;
  data: WatchItem;
}

export interface WatchSearchApiResponse {
  success: boolean;
  data: WatchSearchResult[];
}
