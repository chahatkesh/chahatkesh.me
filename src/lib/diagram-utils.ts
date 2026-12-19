/**
 * Public share path for a saved Mermaid diagram page.
 */
export function getDiagramSharePath(slug: string): string {
  return `/diagrams/${encodeURIComponent(slug)}`;
}
