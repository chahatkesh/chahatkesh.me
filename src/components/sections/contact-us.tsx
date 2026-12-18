import { ArrowUpRight, Mail } from "lucide-react";
import dynamic from "next/dynamic";
import config from "~/config";
import { Socials } from "~/components/shared";
import ContactStamp from "./contact-stamp";

const SpotifyNowPlaying = dynamic(
  () => import("~/components/features/spotify-now-playing"),
);

export default function ContactUs() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="group/contact relative rounded-2xl border border-border bg-card/40 px-5 pb-3 pt-6 sm:px-8 sm:pb-4 sm:pt-8"
    >
      <ContactStamp />
      <div className="md:pr-40">
        <h2
          id="contact-heading"
          className="pr-16 font-ubuntu text-2xl font-semibold leading-tight tracking-tight sm:pr-28 sm:text-3xl md:pr-0"
        >
          Let&apos;s Build Something
        </h2>
        <p className="mt-5 text-pretty text-sm leading-6 text-muted-foreground sm:mt-3 sm:text-[15px] sm:leading-7">
          Some of my best projects started with a message from a stranger.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium sm:gap-x-5 sm:text-sm">
          <a
            className="el-focus-styles inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-ring/30 bg-ring/10 px-2 text-ring transition-colors hover:bg-ring/20 sm:px-3"
            href={`mailto:${config.social.email}`}
          >
            <Mail aria-hidden className="size-4 shrink-0" />
            <span className="[overflow-wrap:anywhere]">
              {config.social.email}
            </span>
          </a>
          <a
            className="el-focus-styles inline-flex min-h-11 items-center gap-1 rounded-sm text-foreground transition-colors hover:text-ring"
            href={config.social.cal}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book a call <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>
      </div>
      <div className="mt-6 flex flex-col border-t border-dashed border-border pt-3 sm:pt-4 md:flex-row md:items-center md:justify-between md:gap-6">
        <Socials />
        <SpotifyNowPlaying />
      </div>
    </section>
  );
}
