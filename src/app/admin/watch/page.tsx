"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import useSWR, { mutate } from "swr";
import { Clapperboard, Loader2, Pencil, Trash2 } from "lucide-react";
import {
  AdminConfirmDialog,
  AdminErrorState,
  AdminListCard,
  AdminListCreateTile,
  AdminListMeta,
  AdminLoadingState,
  AdminPageHeader,
  ProtectedRoute,
  adminListDangerActionClassName,
  adminListIconActionClassName,
} from "~/components/admin";
import { Button, Input, Label } from "~/components/ui";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import { API_ROUTES, MAX_RECENT_WATCH_TITLES } from "~/constants";
import { ADMIN_SWR_CONFIG, adminFetcher } from "~/lib/fetcher";
import {
  currentWatchMonth,
  formatWatchMonth,
  formatWatchRuntime,
  watchMediaLabel,
  watchPosterUrl,
} from "~/lib/watch";
import type {
  WatchItem,
  WatchListApiResponse,
  WatchSearchApiResponse,
  WatchSearchResult,
} from "~/types/watch";

const BREADCRUMBS = [
  { name: "Admin", url: "/admin" },
  { name: "Watch", url: "/admin/watch" },
];

function resultKey(item: { tmdbId: number; mediaType: string }): string {
  return `${item.mediaType}:${item.tmdbId}`;
}

function PosterThumb({ posterPath }: { posterPath: string }) {
  const src = watchPosterUrl(posterPath, "w185");

  if (!src) {
    return <Clapperboard className="size-5" strokeWidth={1.75} />;
  }

  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={60}
      className="h-10 w-7 rounded object-cover"
    />
  );
}

function AdminWatchContent() {
  const { data, error, isLoading } = useSWR<WatchListApiResponse>(
    API_ROUTES.WATCH,
    adminFetcher,
    ADMIN_SWR_CONFIG,
  );

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WatchItem | null>(null);
  const [watchedMonth, setWatchedMonth] = useState(currentWatchMonth);
  const [watchedInTheatre, setWatchedInTheatre] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WatchSearchResult[]>([]);
  const [selected, setSelected] = useState<WatchSearchResult | null>(null);
  const [searchStatus, setSearchStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [searchError, setSearchError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WatchItem | null>(null);
  const [theatreFilter, setTheatreFilter] = useState<"all" | "theatre">("all");
  const [showAllTitles, setShowAllTitles] = useState(false);

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchRequestIdRef = useRef(0);

  const savedKeys = useMemo(() => {
    return new Set((data?.data ?? []).map(resultKey));
  }, [data?.data]);

  const clearScheduledSearch = () => {
    if (!searchTimeoutRef.current) return;
    clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = null;
  };

  const abortSearch = () => {
    if (!searchAbortRef.current) return;
    searchAbortRef.current.abort();
    searchAbortRef.current = null;
  };

  const resetSearch = () => {
    searchRequestIdRef.current += 1;
    clearScheduledSearch();
    abortSearch();
    setQuery("");
    setResults([]);
    setSelected(null);
    setSearchStatus("idle");
    setSearchError("");
  };

  const lookupTitles = (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    searchRequestIdRef.current += 1;
    const requestId = searchRequestIdRef.current;

    clearScheduledSearch();
    abortSearch();
    setSelected(null);

    if (!trimmed) {
      setResults([]);
      setSearchStatus("idle");
      setSearchError("");
      return;
    }

    setSearchStatus("loading");
    setSearchError("");

    searchTimeoutRef.current = setTimeout(async () => {
      const abortController = new AbortController();
      searchAbortRef.current = abortController;

      try {
        const response = await fetch(
          `${API_ROUTES.WATCH_SEARCH}?q=${encodeURIComponent(trimmed)}`,
          {
            cache: "no-store",
            signal: abortController.signal,
          },
        );
        const result = (await response.json()) as WatchSearchApiResponse & {
          error?: string;
        };

        if (!response.ok || !result.success) {
          throw new Error(result.error ?? "Failed to search titles");
        }

        if (searchRequestIdRef.current !== requestId) return;

        setResults(result.data ?? []);
        setSearchStatus("ready");
      } catch (lookupError) {
        if (abortController.signal.aborted) return;
        if (searchRequestIdRef.current !== requestId) return;

        console.error("Failed to search titles:", lookupError);
        setResults([]);
        setSearchStatus("error");
        setSearchError(
          lookupError instanceof Error
            ? lookupError.message
            : "Failed to search titles",
        );
      } finally {
        if (searchAbortRef.current === abortController) {
          searchAbortRef.current = null;
        }
      }
    }, 350);
  };

  useEffect(() => {
    return () => {
      clearScheduledSearch();
      abortSearch();
    };
  }, []);

  const openCreateSheet = () => {
    setEditingItem(null);
    setWatchedMonth(currentWatchMonth());
    setWatchedInTheatre(false);
    resetSearch();
    setIsSheetOpen(true);
  };

  const openEditSheet = (item: WatchItem) => {
    setEditingItem(item);
    setWatchedMonth(item.watchedMonth);
    setWatchedInTheatre(Boolean(item.watchedInTheatre));
    resetSearch();
    setIsSheetOpen(true);
  };

  const closeSheet = () => {
    setIsSheetOpen(false);
    setEditingItem(null);
    setWatchedMonth(currentWatchMonth());
    setWatchedInTheatre(false);
    resetSearch();
  };

  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!watchedMonth) {
      alert("Watched month is required.");
      return;
    }

    if (!editingItem && !selected) {
      alert("Search and pick a title first.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        editingItem
          ? API_ROUTES.WATCH_BY_ID(editingItem._id)
          : API_ROUTES.WATCH,
        {
          method: editingItem ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editingItem
              ? { watchedMonth, watchedInTheatre }
              : {
                  tmdbId: selected?.tmdbId,
                  mediaType: selected?.mediaType,
                  watchedMonth,
                  watchedInTheatre,
                },
          ),
        },
      );

      const result = await response.json();

      if (!response.ok || !result?.success) {
        alert(result?.error ?? "Failed to save title. Please try again.");
        return;
      }

      await mutate(API_ROUTES.WATCH);
      closeSheet();
    } catch (submitError) {
      console.error("Failed to save watch item:", submitError);
      alert("Failed to save title. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeletingId(deleteTarget._id);
    try {
      const response = await fetch(API_ROUTES.WATCH_BY_ID(deleteTarget._id), {
        method: "DELETE",
      });

      if (!response.ok) {
        alert("Failed to delete title. Please try again.");
        return;
      }

      await mutate(API_ROUTES.WATCH);
    } catch (deleteError) {
      console.error("Failed to delete watch item:", deleteError);
      alert("Failed to delete title. Please try again.");
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  };

  if (isLoading) {
    return <AdminLoadingState breadcrumbs={BREADCRUMBS} />;
  }

  if (error || !data?.success) {
    return (
      <AdminErrorState
        breadcrumbs={BREADCRUMBS}
        errorMessage="Failed to load watch list. Please refresh and try again."
      />
    );
  }

  const items = data.data ?? [];
  const theatreCount = items.filter((item) => item.watchedInTheatre).length;
  const visibleItems =
    theatreFilter === "theatre"
      ? items.filter((item) => item.watchedInTheatre)
      : items;
  const canShowAll = visibleItems.length > MAX_RECENT_WATCH_TITLES;
  const listedItems =
    showAllTitles || !canShowAll
      ? visibleItems
      : visibleItems.slice(0, MAX_RECENT_WATCH_TITLES);
  const totalRuntime = visibleItems.reduce(
    (sum, item) => sum + (item.runtime > 0 ? item.runtime : 0),
    0,
  );
  const totalRuntimeLabel = formatWatchRuntime(totalRuntime);
  const hiddenCount = visibleItems.length - MAX_RECENT_WATCH_TITLES;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        breadcrumbs={BREADCRUMBS}
        title="Watch List"
        subtitle="Search TMDB and add movies or series you have watched."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setTheatreFilter("all");
              setShowAllTitles(false);
            }}
            aria-pressed={theatreFilter === "all"}
            className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
              theatreFilter === "all"
                ? "border-foreground/30 bg-muted text-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTheatreFilter("theatre");
              setShowAllTitles(false);
            }}
            aria-pressed={theatreFilter === "theatre"}
            className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
              theatreFilter === "theatre"
                ? "border-foreground/30 bg-muted text-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Theatre ({theatreCount})
          </button>
        </div>
        {totalRuntimeLabel ? (
          <p className="text-sm tabular-nums text-muted-foreground">
            {totalRuntimeLabel}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        <AdminListCreateTile label="Add title" onClick={openCreateSheet} />

        {listedItems.map((item, index) => {
          const isDeleting = deletingId === item._id;

          return (
            <AdminListCard
              key={item._id}
              index={index}
              disabled={isDeleting}
              href="/about/watch"
              openInNewTab
              icon={<PosterThumb posterPath={item.posterPath} />}
              title={item.title}
              meta={
                <AdminListMeta
                  items={[
                    watchMediaLabel(item.mediaType),
                    item.year,
                    formatWatchRuntime(item.runtime),
                    formatWatchMonth(item.watchedMonth),
                    item.watchedInTheatre ? "Theatre" : null,
                  ]}
                />
              }
              actions={
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditSheet(item)}
                    disabled={isDeleting}
                    className={adminListIconActionClassName}
                    aria-label="Edit title"
                    title="Edit"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteTarget(item)}
                    disabled={isDeleting}
                    aria-label="Delete title"
                    title="Delete"
                    className={adminListDangerActionClassName}
                  >
                    {isDeleting ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                </>
              }
            />
          );
        })}

        {visibleItems.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {theatreFilter === "theatre"
              ? "No theatre titles yet."
              : "No titles yet."}
          </p>
        ) : null}

        {canShowAll ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAllTitles((value) => !value)}
            className="w-full text-muted-foreground"
          >
            {showAllTitles
              ? "Show less"
              : `Show ${hiddenCount} older title${hiddenCount === 1 ? "" : "s"}`}
          </Button>
        ) : null}
      </div>

      <Sheet
        open={isSheetOpen}
        onOpenChange={(open) => {
          if (!open) closeSheet();
          else setIsSheetOpen(true);
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-xl"
        >
          <SheetHeader>
            <SheetTitle>{editingItem ? "Edit Title" : "Add Title"}</SheetTitle>
            <SheetDescription>
              {editingItem
                ? "Update the month you watched this title."
                : "Search TMDB, pick a movie or series, then save it."}
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={submitForm} className="mt-6 space-y-5">
            {editingItem ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <PosterThumb posterPath={editingItem.posterPath} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {editingItem.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[watchMediaLabel(editingItem.mediaType), editingItem.year]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="watch-search">Search *</Label>
                  <Input
                    id="watch-search"
                    placeholder="e.g., Interstellar"
                    value={query}
                    onChange={(event) => {
                      const nextQuery = event.target.value;
                      setQuery(nextQuery);
                      lookupTitles(nextQuery);
                    }}
                    disabled={isSaving}
                    className="border-border bg-card"
                    autoComplete="off"
                  />
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {searchStatus === "loading" ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : null}
                    {searchStatus === "loading"
                      ? "Searching TMDB..."
                      : searchStatus === "error"
                        ? searchError
                        : searchStatus === "ready"
                          ? results.length
                            ? "Pick a result to add it."
                            : "No movies or series matched that search."
                          : "Type a movie or series name."}
                  </p>
                </div>

                {results.length > 0 ? (
                  <ul className="max-h-72 space-y-2 overflow-y-auto">
                    {results.map((result) => {
                      const alreadySaved = savedKeys.has(resultKey(result));
                      const isSelected =
                        selected?.tmdbId === result.tmdbId &&
                        selected.mediaType === result.mediaType;
                      const poster = watchPosterUrl(result.posterPath, "w185");

                      return (
                        <li key={resultKey(result)}>
                          <button
                            type="button"
                            disabled={alreadySaved || isSaving}
                            onClick={() => setSelected(result)}
                            className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition-colors ${
                              isSelected
                                ? "border-ring bg-muted/40"
                                : "border-border bg-card hover:border-muted-foreground/30"
                            } disabled:cursor-not-allowed disabled:opacity-60`}
                          >
                            <div className="relative h-14 w-10 flex-shrink-0 overflow-hidden rounded bg-muted">
                              {poster ? (
                                <Image
                                  src={poster}
                                  alt=""
                                  fill
                                  className="object-cover"
                                  sizes="40px"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <Clapperboard className="size-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">
                                {result.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {[
                                  watchMediaLabel(result.mediaType),
                                  result.year,
                                  alreadySaved ? "Already added" : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="watch-watched-month">Watched Month *</Label>
              <Input
                id="watch-watched-month"
                type="month"
                value={watchedMonth}
                onChange={(event) => setWatchedMonth(event.target.value)}
                required
                disabled={isSaving}
                className="border-border bg-card"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={watchedInTheatre}
                onChange={(event) => setWatchedInTheatre(event.target.checked)}
                disabled={isSaving}
                className="size-4 accent-foreground"
              />
              Watched in a theatre
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeSheet}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving || (!editingItem && !selected)}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : editingItem ? (
                  "Update Title"
                ) : (
                  "Add Title"
                )}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete title?"
        description={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.title}" from your watch list.`
            : ""
        }
        confirmLabel="Delete Title"
        onConfirm={confirmDelete}
        confirmDisabled={!deleteTarget || deletingId === deleteTarget?._id}
        loading={Boolean(deleteTarget && deletingId === deleteTarget._id)}
      />
    </div>
  );
}

export default function AdminWatchPage() {
  return (
    <ProtectedRoute>
      <AdminWatchContent />
    </ProtectedRoute>
  );
}
