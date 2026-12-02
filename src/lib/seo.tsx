import type { Metadata } from "next";
import config from "~/config";

export const getSEOTags = ({
  title,
  description,
  keywords,
  openGraph,
  extraTags,
  noIndex = false,
  canonicalUrlRelative,
  markdownUrlRelative,
}: Metadata & {
  canonicalUrlRelative?: string;
  markdownUrlRelative?: string;
  extraTags?: Metadata["other"];
  noIndex?: boolean;
} = {}): Metadata => {
  const finalTitle = title
    ? `${title} | ${config.appName}`
    : config.seo.defaultTitle;

  const finalDescription = description || config.seo.defaultDescription;
  const finalKeywords = keywords || config.seo.defaultKeywords;
  const canonicalUrl = canonicalUrlRelative
    ? `https://${config.domainName}${canonicalUrlRelative}`
    : `https://${config.domainName}`;
  const openGraphTags = buildOpenGraph(
    openGraph,
    finalTitle,
    finalDescription,
    canonicalUrl,
  );

  return {
    title: finalTitle,
    description: finalDescription,
    keywords: finalKeywords,
    applicationName: config.seo.siteName,
    authors: [{ name: config.appName, url: `https://${config.domainName}` }],
    creator: config.appName,
    publisher: config.appName,
    alternates: {
      canonical: canonicalUrl,
      ...(markdownUrlRelative && {
        types: {
          "text/markdown": `https://${config.domainName}${markdownUrlRelative}`,
        },
      }),
    },
    formatDetection: {
      telephone: true,
      date: true,
      address: true,
      email: true,
      url: true,
    },

    metadataBase: new URL(
      process.env.NODE_ENV === "development"
        ? "http://localhost:3000/"
        : `https://${config.domainName}/`,
    ),

    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
      verification: {
        google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      },
    }),

    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large" as const,
          "max-snippet": -1,
          "max-video-preview": -1,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large" as const,
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },

    openGraph: openGraphTags,

    twitter: {
      title: openGraph?.title || finalTitle,
      description: openGraph?.description || finalDescription,
      card: "summary_large_image",
      site: config.author.twitter,
      creator: config.author.twitter,
      // Twitter images are automatically handled by twitter-image.tsx or opengraph-image.tsx
      // Only include if explicitly passed
      ...(openGraph?.images && { images: openGraph.images }),
    },

    // Image size comes from each route's opengraph-image `size` (or an
    // explicit image). A hardcoded 1200×630 here disagrees with video
    // thumbnails. `og:updated_time` used to be "now" on every build, which
    // told crawlers every page had just changed.
    // Viewport stays on the root layout export so pages don't ship two tags.
    ...(extraTags ? { other: extraTags } : {}),
  };
};

function buildOpenGraph(
  openGraph: Metadata["openGraph"],
  title: string,
  description: string,
  canonicalUrl: string,
) {
  const shared = {
    title: openGraph?.title || title,
    description: openGraph?.description || description,
    url: canonicalUrl,
    siteName: config.seo.siteName,
    locale: config.seo.locale,
    ...(openGraph?.images ? { images: openGraph.images } : {}),
  };

  if (openGraph && "type" in openGraph && openGraph.type === "article") {
    return {
      ...shared,
      type: "article" as const,
      publishedTime: openGraph.publishedTime,
      modifiedTime: openGraph.modifiedTime,
      expirationTime: openGraph.expirationTime,
      authors: openGraph.authors,
      section: openGraph.section,
      tags: openGraph.tags,
    };
  }

  if (openGraph && "type" in openGraph && openGraph.type === "profile") {
    return {
      ...shared,
      type: "profile" as const,
      firstName: openGraph.firstName,
      lastName: openGraph.lastName,
      username: openGraph.username,
    };
  }

  if (openGraph && "type" in openGraph && openGraph.type === "video.other") {
    return {
      ...shared,
      type: "video.other" as const,
    };
  }

  return {
    ...shared,
    type: "website" as const,
  };
}

export const renderSchemaTags = (dateModified: string) => {
  const origin = `https://${config.domainName}`;
  const personId = `${origin}/#person`;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              "@id": `${origin}/#profile`,
              name: config.appName,
              description: config.seo.defaultDescription,
              url: origin,
              inLanguage: config.seo.language,
              dateCreated: config.seo.siteCreationDate,
              dateModified,
              mainEntity: { "@id": personId },
              isPartOf: { "@id": `${origin}/#website` },
            },
            {
              "@type": "Person",
              "@id": personId,
              name: config.appName,
              alternateName: "chahatkesh",
              givenName: "Chahat",
              familyName: "Kesharwani",
              jobTitle: config.appDesignation,
              description: config.seo.defaultDescription,
              url: origin,
              sameAs: [
                config.social.github,
                config.social.linkedin,
                config.social.twitter,
                config.social.instagram,
                config.social.youtube,
              ],
              image: `${origin}/chahat.jpg`,
              email: config.social.email,
              telephone: config.social.phone,
              address: {
                "@type": "PostalAddress",
                addressCountry: "IN",
              },
              nationality: {
                "@type": "Country",
                name: "India",
              },
              affiliation: {
                "@type": "CollegeOrUniversity",
                name: "NIT Jalandhar",
              },
              knowsAbout: [
                "Web Development",
                "Full Stack Development",
                "Frontend Development",
                "Backend Development",
                "UI/UX Design",
                "Product Design",
                "Software Engineering",
                "React",
                "Next.js",
                "TypeScript",
                "JavaScript",
                "Node.js",
                "MongoDB",
                "Tailwind CSS",
                "API Development",
                "Responsive Web Design",
                "Software Architecture",
              ],
              hasOccupation: {
                "@type": "Occupation",
                name: "Software Engineer",
                occupationLocation: {
                  "@type": "Country",
                  name: "India",
                },
                skills:
                  "React, Next.js, TypeScript, Node.js, MongoDB, UI/UX Design",
              },
            },
          ],
        }),
      }}
    />
  );
};

export const renderBreadcrumbSchema = (
  items: { name: string; url: string }[],
) => {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: `https://${config.domainName}${item.url}`,
          })),
        }),
      }}
    />
  );
};
