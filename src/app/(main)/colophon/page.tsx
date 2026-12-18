import {
  BookOpen,
  CalendarDays,
  Dumbbell,
  LampCeiling,
  MapPin,
  Radio,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiEslint, SiPrettier, SiTypescript } from "react-icons/si";
import { PageHeader } from "~/components/shared";
import { typo } from "~/components/ui";
import config from "~/config";
import { colorTokens, fonts, techStack, type TechItem } from "~/data/site";
import { getSEOTags, renderBreadcrumbSchema } from "~/lib/seo";
import { cn } from "~/lib/utils";
import Palette from "./palette";

const description = `The type, colors, and code behind ${config.domainName}.`;

export const metadata: Metadata = getSEOTags({
  title: "Colophon",
  description,
  openGraph: { title: `Colophon — ${config.appName}`, description },
  canonicalUrlRelative: "/colophon",
});

const breadcrumbs = [
  { name: "Home", url: "/" },
  { name: "Colophon", url: "/colophon" },
];

const stackGroups = [
  ["core", "Foundation"],
  ["ui", "Interface"],
  ["data", "Data & media"],
  ["infra", "Hosting"],
  ["quality", "Code quality"],
] as const;

type StackItem = Pick<TechItem, "name" | "icon" | "color"> & {
  version?: string;
};

const qualityTools: StackItem[] = [
  {
    name: "ESLint",
    icon: SiEslint,
    color: "text-violet-400 light:text-violet-700",
  },
  {
    name: "Prettier",
    icon: SiPrettier,
    color: "text-amber-300 light:text-amber-700",
  },
  {
    name: "Strict TypeScript",
    icon: SiTypescript,
    color: "text-blue-400 light:text-blue-700",
  },
];

const stackRow =
  "grid gap-3 py-4 text-sm sm:grid-cols-[8rem_1fr] md:grid-cols-[12rem_1fr]";

const notes = [
  {
    icon: LampCeiling,
    title: "The sky follows your clock",
    text: "The theme shifts at 6 am and 6 pm.",
  },
  {
    icon: BookOpen,
    title: "Essay covers",
    text: "Each title inspires its own illustration.",
    href: "/about/writing",
  },
  {
    icon: CalendarDays,
    title: "Two colors, one day",
    text: "GitHub and LeetCode share a square.",
  },
  {
    icon: Radio,
    title: "Now playing",
    text: "Spotify updates pause as you scroll away.",
    href: "/#contact",
  },
  {
    icon: MapPin,
    title: "A link to a pin",
    text: "Shared links zoom straight to the pin.",
    href: "/places",
  },
  {
    icon: Dumbbell,
    title: "Rest days count, too",
    text: "Rest days get their own calendar color.",
    href: "/about/gym",
  },
];

export default function ColophonPage() {
  return (
    <div className="space-y-8">
      {renderBreadcrumbSchema(breadcrumbs)}
      <PageHeader
        breadcrumbs={breadcrumbs}
        title="Colophon"
        subtitle={description}
      />

      <article className="space-y-12 sm:space-y-14">
        <section
          id="design"
          aria-labelledby="type-heading"
          className="space-y-5"
        >
          <h2 id="type-heading" className={typo({ variant: "h2" })}>
            Typefaces
          </h2>
          <ul className="grid grid-cols-2 gap-y-7 md:grid-cols-4">
            {fonts.map((font) => (
              <li
                key={font.family}
                className="border-border even:border-l even:pl-5 md:border-l md:pl-5 md:first:border-0 md:first:pl-0"
              >
                <p
                  aria-hidden
                  className={cn("mb-3 text-5xl leading-none", font.className)}
                >
                  Aa
                </p>
                <p className="text-sm font-medium">{font.family}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {font.usage}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <Palette colors={colorTokens} />

        <section id="stack" aria-labelledby="stack-heading">
          <h2 id="stack-heading" className={typo({ variant: "h2" })}>
            Built with
          </h2>
          <p className="mt-2 text-pretty text-sm leading-6 text-muted-foreground">
            I render pages on the server and use client components for things
            you can interact with, like the palette above.
          </p>
          <dl className="mt-2 divide-y divide-dashed divide-border">
            {stackGroups.map(([category, label]) => (
              <div key={category} className={stackRow}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd
                  className={cn(
                    "gap-x-3 gap-y-3 md:gap-x-6",
                    category === "data"
                      ? "grid grid-cols-2 md:flex md:flex-wrap"
                      : "flex flex-wrap",
                  )}
                >
                  {(category === "quality"
                    ? qualityTools
                    : techStack.filter((tech) => tech.category === category)
                  ).map((tech) => (
                    <span
                      key={tech.name}
                      className="inline-flex items-center gap-2"
                    >
                      <tech.icon
                        aria-hidden
                        className={cn("size-4", tech.color)}
                      />
                      {tech.name}
                      {category === "core" && (
                        <span className="font-mono text-xs text-muted-foreground">
                          {tech.version}
                        </span>
                      )}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="performance"
          aria-labelledby="details-heading"
          className="space-y-5"
        >
          <h2 id="details-heading" className={typo({ variant: "h2" })}>
            A few small details
          </h2>
          <ul className="grid gap-y-6 md:grid-cols-2 md:gap-x-12 md:gap-y-8">
            {notes.map(({ icon: Icon, title, text, href }) => (
              <li key={title} className="flex items-start gap-3">
                <Icon
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-ring"
                />
                <div className="space-y-1.5 text-sm">
                  <h3 className="font-medium">
                    {href ? (
                      <Link
                        href={href}
                        className="el-focus-styles rounded-sm underline decoration-border underline-offset-4 hover:text-ring"
                      >
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </h3>
                  <p className="text-pretty leading-6 text-muted-foreground">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
