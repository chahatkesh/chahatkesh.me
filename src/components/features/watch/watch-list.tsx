"use client";

import useSWR from "swr";
import { Clapperboard } from "lucide-react";
import { Button, Skeleton, typo } from "~/components/ui";
import {
  API_ROUTES,
  SWR_DEDUPING_INTERVAL_MS,
  SWR_ERROR_RETRY_COUNT,
  SWR_ERROR_RETRY_INTERVAL_MS,
} from "~/constants";
import { simpleFetcher } from "~/lib/fetcher";
import { groupWatchItemsByYear } from "~/lib/watch";
import type { WatchListApiResponse } from "~/types/watch";
import { WatchCard } from "./watch-card";

export function WatchList() {
  const { data, error, isLoading, mutate } = useSWR<WatchListApiResponse>(
    API_ROUTES.WATCH,
    simpleFetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      revalidateOnMount: true,
      dedupingInterval: SWR_DEDUPING_INTERVAL_MS,
      errorRetryCount: SWR_ERROR_RETRY_COUNT,
      errorRetryInterval: SWR_ERROR_RETRY_INTERVAL_MS,
    },
  );

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
        aria-busy="true"
      >
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="aspect-[2/3] w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/50 py-20 text-center">
        <p className="text-lg font-medium">Failed to load watch list</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please check your connection and try again.
        </p>
        <Button onClick={() => mutate()} variant="outline" className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const items = data.data ?? [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/50 py-20 text-center">
        <Clapperboard className="mb-4 size-10 text-muted-foreground" />
        <p className="text-lg font-medium">No titles yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Movies and series will appear here once they are added.
        </p>
      </div>
    );
  }

  const groups = groupWatchItemsByYear(items);

  return (
    <div className="space-y-10">
      {groups.map((group, groupIndex) => (
        <section key={group.year} aria-labelledby={`watch-year-${group.year}`}>
          <h2
            id={`watch-year-${group.year}`}
            className={typo({ variant: "h2" })}
          >
            {group.year}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {group.items.map((item, index) => (
              <WatchCard
                key={item._id}
                item={item}
                index={index}
                eager={groupIndex === 0 && index < 5}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
