import { type MetadataRoute } from "next";
import config from "~/config";

const PRIVATE_PATHS = ["/api/", "/admin/", "/private/"];

/**
 * Search, answer, and user-triggered agents. A crawler obeys only its most
 * specific group, so each one repeats the public rule. A later lockdown of
 * `*` cannot quietly drop them from search or from answers that cite the site.
 *
 * Training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider,
 * Amazonbot, Meta-ExternalAgent, Applebot-Extended, and the rest) stay on `*`.
 * They may read public pages. This file does not emit
 * `User-agent: __usage_ai-training` (the IETF training-preference token):
 * absence is "no preference", Allow would opt in, and Disallow would opt out.
 *
 * `Content-Signal` is Cloudflare's usage hint. `ai-train` is omitted on
 * purpose, for the same reason the policy token is omitted. `search` and
 * `ai-input` are yes so answer engines may quote public pages.
 */
const ANSWER_AGENTS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "DuckAssistBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Amzn-SearchBot",
  "Amzn-User",
  "Meta-WebIndexer",
  "Meta-ExternalFetcher",
  "MistralAI-Index",
  "MistralAI-User",
  "Google-Agent",
  "Kimi-SearchBot",
  "Kimi-User",
];

const publicAccess = {
  allow: "/",
  disallow: PRIVATE_PATHS,
  other: {
    "Content-Signal": "search=yes, ai-input=yes",
  },
};

export default function robots(): MetadataRoute.Robots {
  const baseUrl = `https://${config.domainName}`;

  return {
    rules: [
      { userAgent: "*", ...publicAccess },
      ...ANSWER_AGENTS.map((userAgent) => ({ userAgent, ...publicAccess })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
