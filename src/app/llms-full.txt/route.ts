import { NextResponse } from "next/server";
import { getWritingEntries, llmMarkdownHeaders } from "~/lib/writing";

export const dynamic = "force-static";

export async function GET() {
  const writing = await getWritingEntries();
  const body = writing
    .map((entry) => entry.markdown.trimEnd())
    .join("\n\n---\n\n");

  return new NextResponse(`${body}\n`, {
    headers: llmMarkdownHeaders({ index: false }),
  });
}
