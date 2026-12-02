"use client";

import { Dumbbell, NotebookPen, Plane } from "scribbles-icons";
import type { Hobby } from "~/data/about";
import { cn } from "~/lib/utils";

const icons = {
  notebook: NotebookPen,
  barbell: Dumbbell,
  plane: Plane,
} as const;

/** One ink color each, so the three still read as a set. */
const tone: Record<Hobby["illustration"], string> = {
  notebook: "text-amber-300 light:text-amber-700",
  barbell: "text-rose-300 light:text-rose-700",
  plane: "text-ring",
};

export function HobbyIllustration({
  kind,
  className,
}: {
  kind: Hobby["illustration"];
  className?: string;
}) {
  const Icon = icons[kind];

  return (
    <Icon
      aria-hidden
      weight="regular"
      size="100%"
      className={cn(tone[kind], className)}
    />
  );
}
