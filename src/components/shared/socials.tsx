"use client";

import { Linkedin } from "lucide-react";
import { FaInstagram, FaYoutube, FaXTwitter } from "react-icons/fa6";
import { FiGithub } from "react-icons/fi";
import { TbBrandDiscord } from "react-icons/tb";
import { SiBuymeacoffee } from "react-icons/si";
import config from "~/config";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui";

const socialsIcons = [
  {
    label: "GitHub",
    icon: <FiGithub className="size-[1.2rem]" aria-hidden />,
    href: config.social.github,
  },
  {
    label: "LinkedIn",
    icon: <Linkedin className="size-[1.2rem]" aria-hidden />,
    href: config.social.linkedin,
  },
  {
    label: "Instagram",
    icon: <FaInstagram className="size-[1.2rem]" aria-hidden />,
    href: config.social.instagram,
  },
  {
    label: "Discord",
    icon: <TbBrandDiscord className="size-[1.2rem]" aria-hidden />,
    href: config.social.discord,
  },
  {
    label: "YouTube",
    icon: <FaYoutube className="size-[1.2rem]" aria-hidden />,
    href: config.social.youtube,
  },
  {
    label: "X (Twitter)",
    icon: <FaXTwitter className="size-[1.2rem]" aria-hidden />,
    href: config.social.twitter,
  },
  {
    label: "Buy Me a Coffee",
    icon: <SiBuymeacoffee className="size-[1.2rem]" aria-hidden />,
    href: config.social.buymeacoffee,
  },
];

export default function Socials() {
  return (
    <ul
      aria-label="Social links"
      className="-mx-2 flex flex-wrap items-center justify-between sm:justify-start sm:gap-1"
    >
      {socialsIcons.map((social) => (
        <li key={social.label}>
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={social.href}
                className="el-focus-styles flex h-10 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground sm:w-10"
                aria-label={social.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                {social.icon}
              </a>
            </TooltipTrigger>
            <TooltipContent className="shadow-none">
              {social.label}
            </TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}
