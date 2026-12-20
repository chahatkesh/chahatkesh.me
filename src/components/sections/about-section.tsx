import config from "~/config";
import Image from "next/image";
import { Dancing_Script } from "next/font/google";
import { Trophy } from "lucide-react";
import { ImagePreview } from "~/components/shared/image-preview";
import { LinkPreviewImage } from "~/components/shared/link-preview-image";
import { NitjBadge } from "~/components/shared/nitj-badge";
import { badgeClass, PreviewBadge } from "~/components/shared/preview-badge";
import tweet from "~/assets/images/preview/tweet.png";
import hackathon from "~/assets/images/preview/hackathon.jpg";
import annamPhoto from "~/assets/images/preview/annam.jpg";
import chahat from "~/assets/images/preview/chahat-portrait.jpg";
import layr from "~/assets/images/experience/Layr.svg";
import zenbase from "~/assets/images/experience/Zenbase.png";
import annam from "~/assets/images/experience/AnnamAI.png";

const signature = Dancing_Script({ subsets: ["latin"], weight: "400" });

const AboutSection = () => {
  return (
    <section aria-labelledby="home-intro">
      <ImagePreview
        label="Full portrait of Chahat Kesharwani"
        preview={
          <Image
            src={chahat}
            alt="Chahat Kesharwani"
            sizes="320px"
            className="h-auto max-h-[min(50dvh,var(--radix-tooltip-content-available-height))] w-full object-contain"
          />
        }
        className="block w-fit rounded-2xl focus-visible:outline-ring"
      >
        <Image
          alt="Chahat Kesharwani"
          src={chahat}
          width={72}
          height={72}
          placeholder="blur"
          className="size-16 rounded-2xl object-cover object-[center_18%] sm:size-[72px]"
          preload
        />
      </ImagePreview>
      <h1
        id="home-intro"
        className="mt-4 font-ubuntu text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
      >
        Hi, I’m{" "}
        <span className={`${signature.className} tracking-normal`}>Chahat</span>
        .
      </h1>
      <div className="mt-3 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
        <p>
          I’m an engineering student at <NitjBadge /> who enjoys figuring out
          how things work and building things that make sense.
        </p>

        <p>
          I’ve spent the last few years moving between software, design, AI and
          product development. Sometimes that means building a product from
          scratch, sometimes obsessing over a tiny interface detail, and
          sometimes trying an idea just to see where it goes.
        </p>

        <p>
          I co-founded{" "}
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
          , worked with early-stage teams at{" "}
          <PreviewBadge name="Zenbase" logo={zenbase} tint="bg-muted" /> and{" "}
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
          , and built products across different domains. Not everything I’ve
          worked on has gone according to plan, but I’ve learned something from
          every attempt.
        </p>

        <p>
          Outside of building, you’ll probably find me at a{" "}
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
            hackathon
          </ImagePreview>
          , writing about something I’ve been thinking about, exploring a new
          place, or figuring out what to build next.
        </p>

        <p>
          I’m currently looking for a{" "}
          <strong className="font-medium text-foreground">
            Software Engineering role
          </strong>{" "}
          where I can work with good people, solve interesting problems and keep
          getting better at what I do.
        </p>

        <p>
          You can follow along on{" "}
          <PreviewBadge
            name={config.author.twitter}
            preview={
              <Image
                src={tweet}
                alt="Screenshot of Chahat’s post on X"
                sizes="320px"
                className="h-auto w-full"
              />
            }
            href={config.social.twitter}
            tint="bg-muted"
            social
          />{" "}
          or explore some of my work below.
        </p>
      </div>
    </section>
  );
};

export default AboutSection;
