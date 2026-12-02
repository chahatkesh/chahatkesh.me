import { NextResponse } from "next/server";
import config from "~/config";
import { experiences } from "~/data/experience";
import { projects } from "~/data/projects";
import { getWritingEntries, llmMarkdownHeaders } from "~/lib/writing";

export const dynamic = "force-static";

export async function GET() {
  const writing = await getWritingEntries();
  const featuredProjects = projects.filter((project) => project.isFeatured);

  const writingLinks = writing
    .map(
      (entry) =>
        `- [${entry.title}](about/writing/${entry.slug}.md): ${entry.description}`,
    )
    .join("\n");

  const projectLinks = featuredProjects
    .map(
      (project) =>
        `- [${project.title}](projects/${project.slug}): ${project.tagline ?? project.task}`,
    )
    .join("\n");

  const experienceLinks = experiences
    .map(
      (experience) =>
        `- [${experience.role} at ${experience.employer}](about/experience/${experience.slug}): ${experience.tagline}`,
    )
    .join("\n");

  const body = `# ${config.appName}

> ${config.seo.defaultDescription}

Base URL: https://${config.domainName}/

${config.appDescription}

Contact: ${config.social.email}. Based in India.

### How to read this site

- Essay links end in \`.md\`. Those files are the source of truth. Prefer them over the HTML page.
- Other links are HTML. Use them when the answer is not in an essay.
- \`/admin\`, \`/api\`, and \`/private\` are not public.
- This file follows the llms.txt format. Search engines use \`/sitemap.xml\`.

## Writing

Essays, newest first, as Markdown.

${writingLinks}

## Projects

Featured case studies. These pages are HTML.

- [All projects](projects): Catalog of shipped work
${projectLinks}

## Experience

Roles and what shipped. HTML pages.

- [All experience](about/experience): Timeline of roles
${experienceLinks}

## Profile

Who he is, and how this site is built.

- [About](about): Bio, hobbies, and how to reach him
- [Stack](stack): Tools he uses and why
- [Colophon](colophon): How this portfolio is built
- [Writing index](about/writing): HTML listing of the essays
- [Full writing archive](llms-full.txt): Every essay in one Markdown file

## Elsewhere

- [GitHub](${config.social.github}): Code and projects
- [LinkedIn](${config.social.linkedin}): Work history
- [X](${config.social.twitter}): Posts
- [Layr](https://uselayr.com/): Product from the co-founder chapter
`;

  return new NextResponse(body, { headers: llmMarkdownHeaders() });
}
