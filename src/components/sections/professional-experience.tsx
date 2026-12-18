import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ExperienceDates,
  ExperienceLogo,
} from "~/components/features/experience";
import { typo } from "~/components/ui";
import { experiences } from "~/data/experience";
import { cn } from "~/lib/utils";
import styles from "./professional-experience.module.css";

const ProfessionalExperience = () => (
  <section
    id="experience"
    aria-labelledby="experience-heading"
    className="mt-5 space-y-6"
  >
    <h2 id="experience-heading" className={typo({ variant: "h2" })}>
      A Few Places I&apos;ve Worked
    </h2>

    <ol>
      {experiences.map((position) => (
        <li
          key={position.slug}
          className="relative pb-5 before:absolute before:bottom-0 before:left-6 before:top-12 before:w-px before:bg-border before:transition-colors before:duration-500 before:ease-out-quint last:pb-0 last:before:hidden has-[[open]]:before:bg-ring/55 motion-reduce:before:transition-none"
        >
          <details
            name="shipped-experiences"
            className={cn("group/item", styles.disclosure)}
          >
            <summary className="el-focus-styles group/row relative flex cursor-pointer list-none items-start gap-4 rounded-lg [&::-webkit-details-marker]:hidden">
              <ExperienceLogo
                src={position.logo}
                alt=""
                size="md"
                className="size-12 origin-center bg-transparent transition-transform duration-500 ease-out-quint group-hover/row:scale-[1.06] motion-reduce:transition-none"
              />
              <div className="min-w-0 flex-1 self-center">
                <h3 className="font-ubuntu text-sm font-medium uppercase leading-snug tracking-wide text-foreground transition-colors duration-300 group-hover/row:text-ring group-open/item:text-ring sm:text-base">
                  {position.role}
                </h3>
                <div className="mt-1 flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:gap-3">
                  <span className="text-sm">{position.employer}</span>
                  <span
                    aria-hidden="true"
                    className="hidden flex-1 border-t border-dashed border-border transition-colors duration-300 group-hover/row:border-foreground/30 sm:block"
                  />
                  <ExperienceDates
                    start={position.start_date}
                    end={position.end_date}
                    align="inline"
                    className="text-xs"
                  />
                </div>
              </div>
            </summary>
            <div
              className={cn("ml-10 space-y-4 pb-1 pt-3 sm:ml-16", styles.body)}
            >
              <ul
                aria-label="Key contributions"
                className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-ring"
              >
                {position.contributions?.slice(0, 4).map((contribution) => (
                  <li key={contribution}>{contribution}</li>
                ))}
              </ul>
              <Link
                href={`/about/experience/${position.slug}`}
                className="el-focus-styles group/more inline-flex items-center gap-1.5 rounded-sm text-sm text-ring hover:opacity-80"
              >
                View more
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 ease-out-quint group-hover/more:translate-x-1 motion-reduce:transition-none"
                />
                <span className="sr-only">
                  {" "}
                  about {position.role} at {position.employer}
                </span>
              </Link>
            </div>
          </details>
        </li>
      ))}
    </ol>
  </section>
);

export default ProfessionalExperience;
