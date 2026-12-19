import Link from "next/link";

import { cn } from "~/lib/utils";

export type HabitsAdminSection = "track" | "list" | "analysis";

const ITEMS: Array<{
  id: HabitsAdminSection;
  href: string;
  label: string;
}> = [
  { id: "track", href: "/admin/habits", label: "Track" },
  { id: "list", href: "/admin/habits/list", label: "List" },
  { id: "analysis", href: "/admin/habits/analysis", label: "Analysis" },
];

interface HabitsAdminNavProps {
  active: HabitsAdminSection;
}

/** Quiet habit section links, matching the gym admin section nav. */
export function HabitsAdminNav({ active }: HabitsAdminNavProps) {
  return (
    <nav aria-label="Habit sections">
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
        {ITEMS.map((item) => {
          const isActive = item.id === active;

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "el-focus-styles inline-flex min-h-9 items-center text-sm transition-colors duration-200",
                  isActive
                    ? "text-ring"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
