import "server-only";

import { cache } from "react";
import config from "~/config";
import { monthlyChangelog } from "~/data/changelog";
import { projects } from "~/data/projects";
import { youtubeVideos } from "~/data/youtube";
import { getWritingEntries } from "~/lib/writing";

/** Latest real content date. Used for JSON-LD instead of the build clock. */
export const getSiteLastModified = cache(async (): Promise<string> => {
  const writing = await getWritingEntries();
  const stamps = [
    config.seo.siteCreationDate,
    ...monthlyChangelog.map((entry) => entry.publishedAt),
    ...projects.map((project) => project.dateModified || project.datePublished),
    ...youtubeVideos.map((video) => video.publishedAt),
    ...writing.map((entry) => entry.date),
  ];

  const latest = stamps.reduce((best, stamp) =>
    new Date(stamp) > new Date(best) ? stamp : best,
  );

  return new Date(latest).toISOString();
});
