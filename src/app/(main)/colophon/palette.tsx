"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { typo } from "~/components/ui/typography";
import type { ColorToken } from "~/data/site";
import useIsomorphicLayoutEffect from "~/hooks/use-isomorphic";
import { subscribeToColorScheme } from "~/lib/color-scheme";
import { cn } from "~/lib/utils";

// Read the painted swatches so the labels follow the lamp and the clock.
function hexValue(swatch: Element) {
  const rgb = getComputedStyle(swatch).backgroundColor;
  const channels = rgb.match(/\d+/g)?.slice(0, 3);
  if (channels?.length !== 3) return rgb;
  return (
    "#" +
    channels
      .map((n) => Number(n).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export default function Palette({ colors }: { colors: ColorToken[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [values, setValues] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    index: number;
    copied: boolean;
  }>();

  useIsomorphicLayoutEffect(() => {
    if (!list.current) return;
    const swatches = list.current.querySelectorAll("[data-swatch]");
    const read = () => {
      setValues(Array.from(swatches, hexValue));
      setFeedback(undefined);
    };
    read();
    return subscribeToColorScheme(read);
  }, [colors]);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(undefined), 2000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function copy(index: number) {
    try {
      await navigator.clipboard.writeText(values[index]);
      setFeedback({ index, copied: true });
    } catch {
      setFeedback({ index, copied: false });
    }
  }

  return (
    <section aria-labelledby="palette-heading" className="space-y-5">
      <h2 id="palette-heading" className={typo({ variant: "h2" })}>
        Color palette
      </h2>
      <ul
        ref={list}
        className="grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-6 sm:gap-x-3"
      >
        {colors.map((token, index) => (
          <li key={token.name}>
            <button
              type="button"
              disabled={!values[index]}
              onClick={() => copy(index)}
              aria-label={`Copy ${token.name} ${values[index] ?? ""}`}
              className="el-focus-styles group block w-full rounded-lg text-left"
            >
              <span
                data-swatch
                className={cn(
                  "relative mb-2.5 block h-16 rounded-lg border border-foreground/10 sm:h-20",
                  token.color,
                )}
              >
                <span className="absolute right-2 top-2 rounded bg-background/90 p-1.5 text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {feedback?.index === index && feedback.copied ? (
                    <Check aria-hidden className="size-3.5" />
                  ) : (
                    <Copy aria-hidden className="size-3.5" />
                  )}
                </span>
              </span>
              <span className="block text-sm">{token.name}</span>
              <span className="block font-mono text-xs leading-5 text-muted-foreground">
                {values[index] ?? "—"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
