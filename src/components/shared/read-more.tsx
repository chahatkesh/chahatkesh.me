"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "~/lib/utils";

const REVEAL_MS = 300;

export function ReadMore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const settleTimer = useRef<number | null>(null);

  function toggle() {
    setOpen((current) => {
      const next = !current;
      if (settleTimer.current !== null) {
        window.clearTimeout(settleTimer.current);
        settleTimer.current = null;
      }
      if (!next) {
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        settleTimer.current = window.setTimeout(
          () => {
            buttonRef.current?.scrollIntoView({
              block: "nearest",
              behavior: reduce ? "auto" : "smooth",
            });
          },
          reduce ? 0 : REVEAL_MS,
        );
      }
      return next;
    });
  }

  return (
    <div>
      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out-quint motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
        inert={!open}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 pt-4">{children}</div>
        </div>
      </div>
      <button
        ref={buttonRef}
        type="button"
        className="el-focus-styles mt-3 inline-flex items-center gap-1 rounded-md text-[0.92em] font-medium text-foreground/70 transition-colors duration-200 hover:text-foreground"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {open ? "Show less" : "Read more"}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-300 ease-out-quint motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
    </div>
  );
}
