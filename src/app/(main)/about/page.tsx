import Image from "next/image";
import { typo } from "~/components/ui";
import { cn } from "~/lib/utils";
import { getSEOTags, renderBreadcrumbSchema } from "~/lib/seo";
import {
  OutsideTheScreen,
  ProfessionalExperience,
} from "~/components/sections";
import { ImagePreview } from "~/components/sections/image-preview";
import { NitjBadge } from "~/components/shared/nitj-badge";
import { badgeClass, PreviewBadge } from "~/components/shared/preview-badge";
import { ReadMore } from "~/components/shared/read-more";
import { LinkPreviewImage } from "~/components/features/link-preview-image";
import workspaceImage from "~/assets/images/workspace-desk.jpg";
import illustration from "~/assets/images/illustration.png";
import layr from "~/assets/images/experience/Layr.svg";
import zenbase from "~/assets/images/experience/Zenbase.png";
import annam from "~/assets/images/experience/AnnamAI.png";
import annamPhoto from "~/assets/images/preview/annam.jpg";
import hackathon from "~/assets/images/preview/hackathon.jpg";
import resume from "~/assets/images/preview/resume.png";
import writingPhoto from "~/assets/images/hobby/writing.jpg";
import gymPhoto from "~/assets/images/hobby/gym.jpg";
import travellingPhoto from "~/assets/images/hobby/travelling.jpg";
import { PageHeader } from "~/components/shared";
import Link from "next/link";
import {
  ChevronRight,
  Clapperboard,
  Dumbbell,
  Headphones,
  NotebookPen,
  Plane,
  Route,
  Trophy,
} from "lucide-react";
import { FaGoogleDrive } from "react-icons/fa6";
import { type Metadata } from "next";
import config from "~/config";
import { deskSetup, portfolioVersions } from "~/data/about";

export const metadata: Metadata = getSEOTags({
  title: "About",
  description:
    "I like figuring things out, making things, and seeing where an idea can go.",
  openGraph: {
    title: `About ${config.appName} — ${config.appDesignation}`,
    description:
      "I like figuring things out, making things, and seeing where an idea can go.",
  },
  canonicalUrlRelative: "/about",
});

const AboutPage = () => {
  return (
    <div className="space-y-8">
      {renderBreadcrumbSchema([
        { name: "Home", url: "/" },
        { name: "About Me", url: "/about" },
      ])}

      <PageHeader
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "About Me", url: "/about" },
        ]}
        title="A little about me"
        subtitle="I like figuring things out, making things, and seeing where an idea can go."
      />

      <section className="space-y-4">
        {/* Hero Section */}
        <div className="space-y-14">
          <section
            aria-label="About Me"
            className="text-justify text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8"
          >
            <div className="space-y-4">
              <p>
                I&apos;ve been building things for a while now. It started with
                websites and small tools, mostly out of curiosity. Eventually,
                that curiosity took me into startups, product development,
                software engineering and a few ideas of my own. I&apos;m
                currently studying engineering at <NitjBadge />, still learning
                much the same way I started: by trying things, making mistakes,
                and figuring out what works.
              </p>

              <p>
                Over time, the things I built became more ambitious. At{" "}
                <PreviewBadge
                  name="Annam.ai"
                  preview={
                    <Image
                      src={annamPhoto}
                      alt="Photo from Annam.ai"
                      sizes="320px"
                      className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-contain"
                    />
                  }
                  logo={annam}
                  tint="bg-emerald-500/15"
                />
                , I worked on agricultural AI at IIT Ropar, first as a Research
                Intern and later as an Entrepreneur in Residence. It was an
                interesting experience taking ideas beyond prototypes and
                thinking about how they could work in the real world.
              </p>

              <p>
                I&apos;ve also spent quite a bit of time building under
                pressure.{" "}
                <ImagePreview
                  label="Hackathon photo preview"
                  preview={
                    <Image
                      src={hackathon}
                      alt="Photo from a hackathon"
                      sizes="320px"
                      className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-contain"
                    />
                  }
                  className={`${badgeClass} bg-violet-500/15`}
                >
                  <Trophy aria-hidden="true" className="size-4 text-warning" />
                  Hackathons
                </ImagePreview>{" "}
                became a favourite way to experiment with ideas, work with
                different people, and turn something that barely existed on
                Friday into a working prototype by Sunday.
              </p>

              <p>
                Later, I joined{" "}
                <PreviewBadge name="Zenbase" logo={zenbase} tint="bg-muted" />,
                a Singapore-based startup, as a Founding Engineer. I worked on
                tools for real-estate agents and got a closer look at what
                building software for actual businesses involves.
              </p>
            </div>

            <ReadMore>
              <p>
                I also co-founded{" "}
                <PreviewBadge
                  name="Layr"
                  preview={
                    <LinkPreviewImage
                      previewImage="https://uselayr.com/og?title=Know+what+to+build+next.&subtitle=The+AI+product+decision+layer.&variant=default"
                      alt="Layr: Know what to build next"
                      sizes="320px"
                    />
                  }
                  href="https://uselayr.com/"
                  logo={layr}
                  tint="bg-orange-500/15"
                />
                , where we explored how teams could connect customer feedback to
                the product decisions they make. We built a technically strong
                product, but things didn&apos;t work out as we&apos;d hoped. I
                still consider it one of the more valuable experiences I&apos;ve
                had. Building something from scratch teaches you things that are
                difficult to learn any other way.
              </p>

              <p>
                One thing I&apos;ve come to appreciate through all of this is
                how closely design and engineering are connected. I enjoy
                thinking about the architecture behind a product just as much as
                the small details someone might notice while using it. A good
                product, to me, is one where all those decisions come together
                and the experience feels simple.
              </p>

              <p>
                Outside of work, I enjoy{" "}
                <ImagePreview
                  label="Writing preview"
                  preview={
                    <Image
                      src={writingPhoto}
                      alt="Writing"
                      sizes="320px"
                      className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-cover"
                    />
                  }
                  href="/about/writing"
                  className={`${badgeClass} bg-amber-500/15`}
                >
                  <NotebookPen
                    aria-hidden="true"
                    className="size-4 text-amber-300 light:text-amber-700"
                  />
                  writing
                </ImagePreview>
                , going to the{" "}
                <ImagePreview
                  label="Gym preview"
                  preview={
                    <Image
                      src={gymPhoto}
                      alt="Training at the gym"
                      sizes="320px"
                      className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-cover"
                    />
                  }
                  href="/about/gym"
                  className={`${badgeClass} bg-rose-500/15`}
                >
                  <Dumbbell
                    aria-hidden="true"
                    className="size-4 text-rose-300 light:text-rose-700"
                  />
                  gym
                </ImagePreview>
                ,{" "}
                <ImagePreview
                  label="Travelling preview"
                  preview={
                    <Image
                      src={travellingPhoto}
                      alt="A place from a trip"
                      sizes="320px"
                      className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-cover"
                    />
                  }
                  href="/places"
                  className={`${badgeClass} bg-teal-500/15`}
                >
                  <Plane
                    aria-hidden="true"
                    className="size-4 text-teal-300 light:text-teal-700"
                  />
                  travelling
                </ImagePreview>
                , watching{" "}
                <Link
                  href="/about/watch"
                  className={`${badgeClass} bg-sky-500/15`}
                >
                  <Clapperboard
                    aria-hidden="true"
                    className="size-4 text-sky-300 light:text-sky-700"
                  />
                  films
                </Link>
                , listening to{" "}
                <span className={`${badgeClass} bg-violet-500/15`}>
                  <Headphones
                    aria-hidden="true"
                    className="size-4 text-violet-300 light:text-violet-700"
                  />
                  music
                </span>
                , and occasionally getting carried away with an idea that has
                nothing to do with what I was supposed to be doing.
              </p>

              <p>
                I&apos;m still figuring things out, trying new things, and
                looking for problems worth spending time on. That&apos;s
                probably not going to change anytime soon.
              </p>

              <p>
                The longer version of my journey is in{" "}
                <Link
                  href="/about/journey"
                  className={`${badgeClass} bg-sky-500/15`}
                >
                  <Route aria-hidden="true" className="size-4" />
                  My Storyline
                </Link>
                .
              </p>
            </ReadMore>
            <p className="mt-6 text-left">
              For a more structured overview of my experience, here&apos;s my{" "}
              <ImagePreview
                label="Résumé preview"
                preview={
                  <Image
                    src={resume}
                    alt="Chahat Kesharwani’s résumé"
                    sizes="320px"
                    className="h-auto max-h-[var(--radix-tooltip-content-available-height)] w-full object-contain"
                  />
                }
                href={
                  config.resumeUrl ??
                  "https://drive.google.com/file/d/1JvP_x-70uo0o6CSGEzFzd9gjVX9IvKS7/view?usp=sharing"
                }
                target="_blank"
                rel="noopener noreferrer"
                className={`${badgeClass} bg-yellow-400/25`}
              >
                <FaGoogleDrive aria-hidden="true" className="size-4" />
                résumé
              </ImagePreview>
              .
            </p>
          </section>

          {/* My Workspace Section */}
          <section className="mt-10 space-y-6" aria-label="My Workspace">
            <h2 className={typo({ variant: "h2" })}>Where I Work</h2>

            <div className="mt-6 space-y-6">
              {/* Full-width workspace image */}
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border">
                <Image
                  src={workspaceImage}
                  alt="My workspace setup"
                  fill
                  className="object-cover"
                  sizes="(min-width: 912px) 880px, 100vw"
                  priority
                />
              </div>

              {/* Setup list below in smaller format */}
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {deskSetup.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-2 text-foreground/80 transition-transform duration-300 hover:scale-105 hover:text-foreground"
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Professional Experience Section */}
          <ProfessionalExperience />

          {/* Let's Connect Section */}
          <section className="mt-10 space-y-6" aria-label="Let's Connect">
            <h2 className={typo({ variant: "h2" })}>Get in Touch</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              {/* Book a Call CTA */}
              <Link
                href={config.social.cal}
                target="_blank"
                rel="noopener noreferrer"
                className="el-focus-styles group block rounded-lg"
              >
                <div className="h-full rounded-lg border-2 border-ring/30 bg-ring/5 p-6 transition-all duration-300 hover:border-ring/50 hover:bg-ring/10">
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="font-ubuntu text-base font-medium text-foreground">
                      Book a Call
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    30 minutes. Your project, your idea, or just a conversation
                    about something you&apos;re building.
                  </p>
                  <div className="flex items-center gap-2 text-ring text-sm font-medium">
                    <span>Schedule Now</span>
                    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>

              {/* All Links CTA */}
              <Link
                href="/links"
                className="el-focus-styles group block rounded-lg"
              >
                <div className="h-full rounded-lg border border-border bg-card/50 p-6 transition-all duration-300 hover:border-muted-foreground/30 hover:bg-muted/50">
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="font-ubuntu text-base font-medium text-foreground">
                      All My Links
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Every place I exist online, in one spot.
                  </p>
                  <div className="flex items-center gap-2 text-ring text-sm font-medium">
                    <span>View Links</span>
                    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </div>
          </section>

          <OutsideTheScreen />

          {/* Poem Section */}
          <section aria-label="A note on me" className="mt-10">
            <h2 className={typo({ variant: "h2" })}>
              A note I wrote to myself
            </h2>
            <div className="relative mt-6 overflow-hidden rounded-xl border border-border bg-card/30 px-7 py-9 sm:px-9 sm:py-10">
              <div className="absolute left-0 top-0 h-full w-[3px] rounded-l-xl bg-ring opacity-45" />
              <span
                aria-hidden="true"
                className="absolute -top-2 left-5 select-none font-poem text-[7rem] leading-none text-ring/15 sm:text-[8.5rem]"
              >
                &ldquo;
              </span>
              {/* Decorative illustration */}
              <Image
                src={illustration}
                alt=""
                aria-hidden="true"
                loading="eager"
                className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-auto select-none object-contain sm:block light:mix-blend-multiply light:[filter:invert(1)_hue-rotate(180deg)]"
              />
              <div className="relative z-10 space-y-5 pl-2 font-poem text-[0.98rem] italic leading-[1.85] text-muted-foreground sm:text-[1.03rem]">
                <p>
                  I build things with care,
                  <br />
                  and sometimes I hate how much I care.
                </p>
                <p>
                  I overthink everything.
                  <br />
                  the work, the words, the weight of it all.
                  <br />
                  I fix what I can,
                  <br />
                  and apologize for what I can&apos;t.
                </p>
                <p>
                  I hold on too long.
                  <br />
                  to ideas, to people.
                  <br />
                  even when they&apos;ve already let go.
                </p>
                <p>
                  And sometimes I feel alone,
                  <br />
                  not because no one&apos;s there,
                  <br />
                  but because I go deeper than most.
                </p>
                <p className="not-italic text-foreground/90">
                  still waiting to meet someone
                  <br />
                  who loves as <em className="italic text-ring">fiercely</em> as
                  I build.
                </p>
              </div>
            </div>
          </section>

          {/* Portfolio Evolution Section */}
          <section className="mt-10 space-y-6" aria-label="Portfolio Evolution">
            <h2 className={typo({ variant: "h2" })}>Portfolio Evolution</h2>
            <div className="relative">
              {/* Timeline line - vertical on mobile, horizontal on desktop */}
              <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-border via-muted-foreground/30 to-border opacity-50 md:left-0 md:right-0 md:top-2 md:bottom-auto md:h-0.5 md:w-auto md:bg-gradient-to-r" />

              <div
                className="space-y-6 md:gap-6 md:space-y-0 md:grid"
                style={{
                  gridTemplateColumns: `repeat(${portfolioVersions.length}, minmax(0, 1fr))`,
                }}
              >
                {portfolioVersions.map((v) => {
                  const inner = (
                    <>
                      <div
                        className={cn(
                          "relative z-10 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border-2 border-background transition-all duration-300",
                          v.isCurrent
                            ? "bg-ring shadow-lg shadow-ring/20 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-ring/30"
                            : "bg-muted group-hover:bg-muted-foreground/30",
                        )}
                      />
                      <div className="flex-1 md:space-y-1">
                        <span className="block font-ubuntu text-sm font-medium text-foreground transition-colors group-hover:text-ring">
                          {v.version}
                        </span>
                        <span
                          className={cn(
                            "block text-xs transition-colors",
                            v.isCurrent
                              ? "text-ring group-hover:text-ring/80"
                              : "text-muted-foreground group-hover:text-foreground/80",
                          )}
                        >
                          {v.label}
                        </span>
                      </div>
                    </>
                  );

                  if (v.url) {
                    return (
                      <Link
                        key={v.version}
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="el-focus-styles group relative flex items-center gap-4 rounded-md transition-all duration-300 md:flex-col md:items-start md:space-y-3"
                      >
                        {inner}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={v.version}
                      className="group relative flex items-center gap-4 md:flex-col md:items-start md:space-y-3"
                    >
                      {inner}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
