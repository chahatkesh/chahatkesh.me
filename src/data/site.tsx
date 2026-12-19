import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiMongodb,
  SiVercel,
  SiFramer,
  SiRadixui,
  SiCloudinary,
  SiReactquery,
  SiZod,
} from "react-icons/si";
import type { IconType } from "react-icons";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TechItem {
  name: string;
  version?: string;
  icon: IconType;
  color: string;
  category: "core" | "ui" | "data" | "infra";
}

export interface ColorToken {
  name: string;
  color: string;
}

interface FontEntry {
  family: string;
  usage: string;
  className: string;
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

export const techStack: TechItem[] = [
  {
    name: "Next.js",
    version: "16.4",
    icon: SiNextdotjs,
    color: "text-foreground/80",
    category: "core",
  },
  {
    name: "React",
    version: "19",
    icon: SiReact,
    color: "text-sky-500 light:text-sky-700",
    category: "core",
  },
  {
    name: "TypeScript",
    version: "5.9",
    icon: SiTypescript,
    color: "text-blue-400 light:text-blue-700",
    category: "core",
  },
  {
    name: "Tailwind CSS",
    icon: SiTailwindcss,
    color: "text-cyan-300 light:text-cyan-700",
    category: "ui",
  },
  {
    name: "Framer Motion",
    icon: SiFramer,
    color: "text-pink-400 light:text-pink-700",
    category: "ui",
  },
  {
    name: "Radix UI",
    icon: SiRadixui,
    color: "text-violet-400 light:text-violet-700",
    category: "ui",
  },
  {
    name: "MongoDB",
    icon: SiMongodb,
    color: "text-green-500 light:text-green-700",
    category: "data",
  },
  {
    name: "React Query",
    icon: SiReactquery,
    color: "text-red-400 light:text-red-700",
    category: "data",
  },
  {
    name: "Cloudinary",
    icon: SiCloudinary,
    color: "text-blue-300 light:text-blue-700",
    category: "data",
  },
  {
    name: "Zod",
    icon: SiZod,
    color: "text-blue-600",
    category: "data",
  },
  {
    name: "Vercel",
    icon: SiVercel,
    color: "text-foreground/80",
    category: "infra",
  },
];

export const colorTokens: ColorToken[] = [
  { name: "Canvas", color: "bg-background" },
  { name: "Border", color: "bg-border" },
  { name: "Muted", color: "bg-muted-foreground" },
  { name: "Text", color: "bg-foreground" },
  { name: "Accent", color: "bg-ring" },
  { name: "Gold", color: "bg-warning" },
];

export const fonts: FontEntry[] = [
  {
    family: "League Spartan",
    usage: "Headings",
    className: "font-ubuntu font-semibold",
  },
  {
    family: "Outfit",
    usage: "Body text",
    className: "font-sans",
  },
  {
    family: "Lora",
    usage: "Essays & poetry",
    className: "font-poem italic",
  },
  {
    family: "System Mono",
    usage: "Code & values",
    className: "font-mono",
  },
];
