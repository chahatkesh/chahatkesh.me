import { type Metadata } from "next";
import { PageHeader } from "~/components/shared";
import { WatchList } from "~/components/features/watch";
import { getSEOTags, renderBreadcrumbSchema } from "~/lib/seo";
import config from "~/config";

export const metadata: Metadata = getSEOTags({
  title: "Watch",
  description: "Movies and series I have watched.",
  canonicalUrlRelative: "/about/watch",
  keywords: ["movies", "series", "watch list", config.appName],
  openGraph: {
    title: `Watch — ${config.appName}`,
    description: "Movies and series I have watched.",
  },
});

export default function WatchPage() {
  return (
    <div className="space-y-8">
      {renderBreadcrumbSchema([
        { name: "Home", url: "/" },
        { name: "About Me", url: "/about" },
        { name: "Watch", url: "/about/watch" },
      ])}

      <PageHeader
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "About Me", url: "/about" },
          { name: "Watch", url: "/about/watch" },
        ]}
        title="Watched"
        subtitle="Movies and series I have watched."
      />

      <WatchList />
    </div>
  );
}
