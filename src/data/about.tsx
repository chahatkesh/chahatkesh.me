import { type ReactNode } from "react";
import { type StaticImageData } from "next/image";
import {
  FaLaptop,
  FaHeadphones,
  FaMobileAlt,
  FaPenFancy,
} from "react-icons/fa";
import gymPhoto from "~/assets/images/hobby/gym.jpg";
import travellingPhoto from "~/assets/images/hobby/travelling.jpg";

// ── Hobbies ───────────────────────────────────────────────────────
export type Hobby = {
  caption: string;
  label: string;
  href: string;
} & (
  | { illustration: "barbell" | "plane"; image: StaticImageData }
  | { illustration: "notebook" | "film"; image?: never }
);

export const hobbies: Hobby[] = [
  {
    illustration: "plane",
    caption: "Paragliding over Bir Billing on a December trip to Himachal.",
    label: "Explore places",
    href: "/places",
    image: travellingPhoto,
  },
  {
    illustration: "barbell",
    caption: "I turned a year of training into a lock-screen wallpaper.",
    label: "Training log",
    href: "/about/gym",
    image: gymPhoto,
  },
  {
    illustration: "notebook",
    caption:
      "Sometimes I write to explain things. Sometimes I write to myself.",
    label: "Read my writing",
    href: "/about/writing",
  },
  {
    illustration: "film",
    caption: "Movies and series, logged month by month.",
    label: "See what I watched",
    href: "/about/watch",
  },
];

// ── Desk / Workspace Setup ────────────────────────────────────────
export interface DeskItem {
  name: string;
  icon: ReactNode;
}

export const deskSetup: DeskItem[] = [
  {
    name: "MacBook Pro M3 (2023)",
    icon: <FaLaptop className="text-foreground/80" />,
  },
  {
    name: "CMF by Nothing Buds 2",
    icon: <FaHeadphones className="text-blue-300 light:text-blue-700" />,
  },
  {
    name: "XP Pen Deco01 V2",
    icon: <FaPenFancy className="text-orange-400 light:text-orange-700" />,
  },
  {
    name: "iPhone 15 Pro",
    icon: <FaMobileAlt className="text-foreground/70" />,
  },
];

// ── Portfolio Evolution ───────────────────────────────────────────
export interface PortfolioVersion {
  version: string;
  label: string;
  url?: string;
  isCurrent?: boolean;
}

export const portfolioVersions: PortfolioVersion[] = [
  {
    version: "v4.0",
    label: "Next.js - Current Version",
    url: "/changelog",
    isCurrent: true,
  },
  {
    version: "v3.0",
    label: "React + Tailwind - My Minimal Era",
    url: "https://v3.chahatkesh.me",
  },
  {
    version: "v2.0",
    label: "Stepping into React",
    url: "https://v2.chahatkesh.me",
  },
  {
    version: "v1.0",
    label: "HTML/CSS Beginnings",
    url: "https://v1.chahatkesh.me",
  },
];
