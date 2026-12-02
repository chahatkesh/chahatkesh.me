import config from "~/config";
import { getSiteLastModified } from "~/lib/site-dates";

export async function HomeJsonLd() {
  const dateModified = await getSiteLastModified();
  const origin = `https://${config.domainName}`;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${origin}/#website`,
          name: config.appName,
          description: config.seo.defaultDescription,
          url: origin,
          inLanguage: config.seo.language,
          datePublished: config.seo.siteCreationDate,
          dateModified,
          publisher: { "@id": `${origin}/#person` },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${origin}/projects?search={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }),
      }}
    />
  );
}
