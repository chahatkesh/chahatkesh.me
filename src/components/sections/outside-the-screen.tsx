import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { typo } from "~/components/ui";
import { hobbies } from "~/data/about";
import { cn } from "~/lib/utils";
import { HobbyIllustration } from "./hobby-illustration";
import styles from "./outside-the-screen.module.css";

const photoSizes = {
  plane: "(min-width: 912px) 460px, (min-width: 768px) 50vw, min(92vw, 480px)",
  barbell:
    "(min-width: 912px) 300px, (min-width: 768px) 34vw, min(80vw, 400px)",
  notebook: "(min-width: 768px) 9rem, 8.25rem",
};

export default function OutsideTheScreen() {
  return (
    <section
      id="outside-the-screen"
      aria-labelledby="outside-the-screen-title"
      className="space-y-6"
    >
      <h2 id="outside-the-screen-title" className={typo({ variant: "h2" })}>
        Outside the Screen
      </h2>
      <ul className="mx-auto grid max-w-lg items-center gap-7 px-2 py-3 md:max-w-none md:grid-cols-[1.35fr_1fr] md:gap-x-10">
        {hobbies.map(({ illustration, href, caption, label, image }) => (
          <li key={href} className={cn(styles.entry, styles[illustration])}>
            <Link href={href} className={cn("el-focus-styles", styles.paper)}>
              <Image
                src={image}
                alt=""
                placeholder="blur"
                sizes={photoSizes[illustration]}
                className={styles.photo}
              />
              <div className={styles.mark} aria-hidden>
                {illustration === "plane" && (
                  <svg viewBox="0 0 110 36" fill="none" stroke="currentColor">
                    <circle cx="4" cy="23" r="3" strokeWidth="2" />
                    <path
                      d="M10 22C34 15 52 37 63 26S50 1 46 14C41 31 86 28 107 5"
                      strokeDasharray="4 5"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <HobbyIllustration kind={illustration} className="size-8" />
              </div>
              <p className="text-balance font-poem text-base italic leading-7">
                {caption}
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-ring">
                {label}
                <ArrowUpRight aria-hidden className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
