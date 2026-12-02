import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Outfit and Lora, read once for Satori.
 * next/font is invisible to ImageResponse, which only accepts font bytes.
 * Paths stay literal so the production file trace includes them.
 * Files are the latin cuts under src/assets/fonts/og (SIL OFL).
 */

export const OG_SANS = "Outfit";
export const OG_SERIF = "Lora";

const [outfitRegular, outfitMedium, loraRegular] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/fonts/og/Outfit-Regular.woff")),
  readFile(join(process.cwd(), "src/assets/fonts/og/Outfit-Medium.woff")),
  readFile(join(process.cwd(), "src/assets/fonts/og/Lora-Regular.woff")),
]);

export const ogSansFonts = [
  {
    name: OG_SANS,
    data: outfitRegular,
    weight: 400 as const,
    style: "normal" as const,
  },
  {
    name: OG_SANS,
    data: outfitMedium,
    weight: 500 as const,
    style: "normal" as const,
  },
];

export const ogWritingFonts = [
  ...ogSansFonts,
  {
    name: OG_SERIF,
    data: loraRegular,
    weight: 400 as const,
    style: "normal" as const,
  },
];
