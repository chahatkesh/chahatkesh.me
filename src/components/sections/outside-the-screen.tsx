import Image from "next/image";
import Link from "next/link";
import { typo } from "~/components/ui";
import { hobbies, type Hobby } from "~/data/about";
import { cn } from "~/lib/utils";
import { HobbyIllustration } from "./hobby-illustration";
import styles from "./outside-the-screen.module.css";

type Density = "full" | "quiet";

const lean: Record<Hobby["illustration"], string> = {
  notebook: "-rotate-6",
  barbell: "rotate-3",
  plane: "-rotate-6",
};

const OutsideTheScreen = ({ variant = "full" }: { variant?: Density }) => {
  const headingId =
    variant === "full"
      ? "outside-the-screen-title"
      : "outside-the-screen-home-title";

  return (
    <section
      id={variant === "full" ? "outside-the-screen" : "outside-the-screen-home"}
      aria-labelledby={headingId}
      className="space-y-6"
    >
      <h2 id={headingId} className={typo({ variant: "h2" })}>
        Outside the Screen
      </h2>

      <ul className="grid list-none grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {hobbies.map((hobby) => (
          <li key={hobby.title} className="min-w-0">
            {variant === "full" ? (
              <AboutCard hobby={hobby} />
            ) : (
              <HomeCard hobby={hobby} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

function AboutCard({ hobby }: { hobby: Hobby }) {
  return (
    <>
      <div className="sm:hidden">
        <HomeCard hobby={hobby} />
      </div>
      <Link
        href={hobby.href}
        className={cn(
          "el-focus-styles relative hidden aspect-[3/2] overflow-hidden rounded-2xl sm:block",
          styles.card,
        )}
      >
        <Image
          src={hobby.image}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 500px) 280px, 1px"
          className={cn("object-cover object-center", styles.photo)}
        />
        <span
          aria-hidden
          className={cn("absolute inset-0 z-[1]", styles.veil)}
        />
        <span className={styles.mark}>
          <span className={cn("block size-full", lean[hobby.illustration])}>
            <HobbyIllustration kind={hobby.illustration} />
          </span>
        </span>
        <span
          className={cn(
            "absolute bottom-3 right-3 z-[3] max-w-[75%] text-right",
            styles.caption,
          )}
        >
          <h3 className="font-ubuntu text-[15px] font-medium tracking-tight text-white">
            {hobby.title}
          </h3>
          <span className="mt-0.5 block text-[13px] leading-snug text-white/75">
            {hobby.label}
          </span>
        </span>
      </Link>
    </>
  );
}

function HomeCard({ hobby }: { hobby: Hobby }) {
  return (
    <Link
      href={hobby.href}
      className="el-focus-styles group flex h-full items-center gap-3 rounded-2xl px-1 py-2"
    >
      <span
        className={cn(
          "grid size-14 shrink-0 place-items-center transition-transform duration-500 ease-out-quint group-hover:rotate-0 group-focus-visible:rotate-0",
          lean[hobby.illustration],
        )}
      >
        <HobbyIllustration kind={hobby.illustration} />
      </span>
      <span className="min-w-0">
        <h3 className="font-ubuntu text-sm font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-ring group-focus-visible:text-ring">
          {hobby.title}
        </h3>
        <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
          {hobby.label}
        </span>
      </span>
    </Link>
  );
}

export default OutsideTheScreen;
