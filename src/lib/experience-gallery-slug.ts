import { experiences } from "~/data/experience";

/**
 * Gallery images are keyed by companyId for multi-role employers
 * (for example Annam.ai → "annam-ai"), otherwise by the experience slug.
 */
export function resolveExperienceGallerySlug(slug: string): string | undefined {
  const match = experiences.find(
    (item) => item.slug === slug || item.companyId === slug,
  );
  if (!match) return undefined;
  return match.companyId ?? match.slug;
}

export function experienceGalleryLookupSlugs(slug: string): string[] {
  const resolved = resolveExperienceGallerySlug(slug) ?? slug;
  return Array.from(new Set([resolved, slug]));
}
