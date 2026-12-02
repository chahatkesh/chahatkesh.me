import { type ConfigProps } from "./types/config";

export const config = {
  appName: "Chahat Kesharwani",
  appDesignation: "Engineer · Builder · Explorer",
  appDescription: `I'm Chahat, an engineering student at NIT Jalandhar looking for a software engineering role. I build AI-powered products, care deeply about architecture and craft, and co-founded Layr — the product was strong, and that chapter has ended.`,
  domainName: "chahatkesh.me",
  resumeUrl: process.env.NEXT_PUBLIC_RESUME_URL,
  author: {
    name: "Chahat Kesharwani",
    email: "ckesharwani4@gmail.com",
    url: "https://chahatkesh.me",
    github: "chahatkesh",
    twitter: "@chahatkesh",
    leetcode: "chahatkesh",
  },

  seo: {
    titleTemplate: "%s | Chahat Kesharwani",
    defaultTitle: "Chahat Kesharwani - Engineer · Builder · Explorer",
    defaultDescription:
      "Engineering student at NIT Jalandhar looking for a software engineering role. I build AI-powered products, and I co-founded Layr.",
    defaultKeywords: [
      "Chahat Kesharwani",
      "chahatkesh",
      "engineer builder explorer",
      "Layr co-founder",
      "product engineer",
      "product builder",
      "startup engineer",
      "frontend engineer",
      "full stack developer",
      "AI products",
      "React developer",
      "Next.js developer",
      "TypeScript developer",
      "software engineer India",
      "portfolio website",
      "Zenbase",
      "open source developer",
      "hackathon winner",
      "NIT Jalandhar",
    ],
    language: "en-US",
    locale: "en_US",
    siteCreationDate: "2025-07-05",
    siteName: "Chahat Kesharwani Portfolio",
    siteType: "portfolio",
  },

  location: {
    city: "India",
    country: "India",
    countryCode: "IN",
    timeZone: "Asia/Kolkata",
  },

  colors: {
    theme: "dark",
    main: "#000000",
  },

  social: {
    github: "https://github.com/chahatkesh",
    linkedin: "https://www.linkedin.com/in/chahatkesharwani/",
    instagram: "https://www.instagram.com/chahat.kesharwanii/",
    discord: "https://discordapp.com/users/chahatkesh/",
    email: "ckesharwani4@gmail.com",
    phone: "+919170602005",
    youtube: "https://www.youtube.com/@chahatkesh",
    twitter: "https://x.com/chahatkesh",
    buymeacoffee: "https://buymeacoffee.com/chahatkesh",
    cal: "https://cal.com/chahatkesh/",
  },
} as ConfigProps;

export default config;
