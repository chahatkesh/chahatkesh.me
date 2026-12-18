import Image from "next/image";
import { Clapperboard } from "lucide-react";
import { MotionDiv } from "~/components/shared";
import {
  formatWatchMonthShort,
  watchMediaLabel,
  watchPosterUrl,
} from "~/lib/watch";
import type { WatchItem } from "~/types/watch";

type WatchCardProps = {
  item: WatchItem;
  index?: number;
  /** First-row posters are the largest paint on the page. */
  eager?: boolean;
};

const coverBadgeClassName =
  "absolute top-2 right-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-background/45 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-foreground backdrop-blur-md";

export function WatchCard({ item, index = 0, eager = false }: WatchCardProps) {
  const poster = watchPosterUrl(item.posterPath, "w342");
  const month = formatWatchMonthShort(item.watchedMonth);
  const coverLabel = month
    ? item.watchedInTheatre
      ? `${month} in Theatre`
      : month
    : item.watchedInTheatre
      ? "Theatre"
      : "";
  const meta = [item.year, watchMediaLabel(item.mediaType)]
    .filter(Boolean)
    .join(" · ");

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.04 * index }}
      className="h-full"
    >
      <article className="h-full">
        <div className="relative aspect-[2/3] w-full cursor-default overflow-hidden rounded-lg bg-muted">
          {poster ? (
            <Image
              src={poster}
              alt={`${item.title} poster`}
              fill
              draggable={false}
              className="pointer-events-none object-cover select-none"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              loading={eager ? "eager" : "lazy"}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Clapperboard className="size-8 text-muted-foreground" />
            </div>
          )}
          {coverLabel ? (
            <span className={coverBadgeClassName}>{coverLabel}</span>
          ) : null}
        </div>
        <h2 className="mt-2 truncate text-sm font-medium tracking-tight">
          {item.title}
        </h2>
        {meta ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{meta}</p>
        ) : null}
      </article>
    </MotionDiv>
  );
}
