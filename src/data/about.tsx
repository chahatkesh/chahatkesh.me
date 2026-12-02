import { type ReactNode } from "react";
import { type StaticImageData } from "next/image";
import {
  FaLaptop,
  FaHeadphones,
  FaMobileAlt,
  FaPenFancy,
} from "react-icons/fa";
import writingPhoto from "~/assets/images/hobby/writing.jpg";
import gymPhoto from "~/assets/images/hobby/gym.jpg";
import travellingPhoto from "~/assets/images/hobby/travelling.jpg";

// ── Hobbies ───────────────────────────────────────────────────────
export interface Hobby {
  illustration: "notebook" | "barbell" | "plane";
  title: string;
  label: string;
  href: string;
  /** 1800×1200 (3:2). The about card crops with object-cover. */
  image: StaticImageData;
}

export const hobbies: Hobby[] = [
  {
    illustration: "notebook",
    title: "Writing",
    label: "Essays & notes",
    href: "/about/writing",
    image: writingPhoto,
  },
  {
    illustration: "barbell",
    title: "Gym",
    label: "Training logs",
    href: "/about/gym",
    image: gymPhoto,
  },
  {
    illustration: "plane",
    title: "Travelling",
    label: "Places I've been",
    href: "/places",
    image: travellingPhoto,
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
