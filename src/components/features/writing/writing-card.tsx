import Link from "next/link";
import { Clock3 } from "lucide-react";
import { RevealCard } from "~/components/shared";
import { formatDate } from "~/lib/date-utils";
import { WRITING_CATEGORY_LABELS, type WritingEntry } from "~/lib/writing";
import { WritingCover } from "./writing-cover";

export type WritingCardEntry = Pick<
  WritingEntry,
  "slug" | "title" | "category" | "date" | "readingTime"
>;

type WritingCardProps = {
  entry: WritingCardEntry;
  index?: number;
};

export function WritingCard({ entry, index = 0 }: WritingCardProps) {
  return (
    <RevealCard index={index}>
      <Link
        href={`/about/writing/${entry.slug}`}
        className="el-focus-styles group block rounded-xl"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-card">
          <WritingCover
            slug={entry.slug}
            title={entry.title}
            category={entry.category}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>

        <div className="mt-4 space-y-2.5 [container-type:inline-size]">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1 font-sans text-xs text-muted-foreground [@container(min-width:20rem)]:gap-x-2">
            <span className="basis-full font-medium [@container(min-width:17rem)]:basis-auto">
              {WRITING_CATEGORY_LABELS[entry.category]}
            </span>
            <span
              aria-hidden
              className="hidden [@container(min-width:17rem)]:inline"
            >
              ·
            </span>
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            <span className="flex items-center gap-1">
              <span
                aria-hidden
                className="hidden [@container(min-width:17rem)]:inline [@container(min-width:20rem)]:mr-1"
              >
                ·
              </span>
              <Clock3 aria-hidden className="size-3" />
              {entry.readingTime} min read
            </span>
          </div>

          <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors duration-300 group-hover:text-ring sm:text-xl">
            {entry.title}
          </h3>
        </div>
      </Link>
    </RevealCard>
  );
}
