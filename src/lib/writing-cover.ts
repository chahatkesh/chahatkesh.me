import type { WritingCategory } from "~/lib/writing";

export const WRITING_COVER_VIEWBOX = { width: 1600, height: 900 } as const;

export type WritingCoverAppearance = "dark" | "light";

export type WritingCoverPalette = {
  bg: string;
  ink: string;
  accent: string;
};

export const WRITING_COVER_PALETTES = {
  brass: { bg: "#17140f", ink: "#eee6d6", accent: "#d2ae6e" },
  rose: { bg: "#171013", ink: "#f0e4e7", accent: "#d68e9c" },
  iris: { bg: "#121019", ink: "#e8e4f0", accent: "#a797d4" },
  sage: { bg: "#0f1511", ink: "#e2ece4", accent: "#86b691" },
  teal: { bg: "#0d1516", ink: "#e2eeee", accent: "#19b8c0" },
  copper: { bg: "#18110c", ink: "#f0e2d2", accent: "#de9356" },
  cocoa: { bg: "#1a1214", ink: "#f6ebe6", accent: "#e36a5a" },
  slate: { bg: "#0f141a", ink: "#e0e8f0", accent: "#8eaccb" },
} as const satisfies Record<string, WritingCoverPalette>;

/** Same motifs, printed on tinted paper instead of a dark plate. */
export const WRITING_COVER_PALETTES_LIGHT = {
  brass: { bg: "#f5f0e6", ink: "#3a3025", accent: "#a8742f" },
  rose: { bg: "#f7eff1", ink: "#3e2a30", accent: "#b05a6c" },
  iris: { bg: "#f2f0f7", ink: "#2f2a3e", accent: "#6f5ca6" },
  sage: { bg: "#eff4f0", ink: "#22342a", accent: "#3f8155" },
  teal: { bg: "#edf5f5", ink: "#1a3233", accent: "#0b7f87" },
  copper: { bg: "#f7f0e8", ink: "#3a281b", accent: "#b8692a" },
  cocoa: { bg: "#f8eeea", ink: "#3c2422", accent: "#c44536" },
  slate: { bg: "#eff3f7", ink: "#233040", accent: "#3f6f96" },
} as const satisfies Record<
  keyof typeof WRITING_COVER_PALETTES,
  WritingCoverPalette
>;

export const WRITING_COVER_MOTIFS = [
  "home",
  "company",
  "uncertainty",
  "growth",
  "writing",
  "structure",
  "architecture",
  "backend",
  "cake",
] as const;

export type WritingCoverMotif = (typeof WRITING_COVER_MOTIFS)[number];

const MOTIF_PALETTE: Record<
  WritingCoverMotif,
  keyof typeof WRITING_COVER_PALETTES
> = {
  home: "brass",
  company: "rose",
  uncertainty: "iris",
  growth: "sage",
  writing: "teal",
  structure: "slate",
  architecture: "copper",
  backend: "teal",
  cake: "cocoa",
};

export type WritingCoverSpec = {
  motif: WritingCoverMotif;
  palette: WritingCoverPalette;
  seed: number;
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function inferWritingCoverMotif(
  title: string,
  category?: WritingCategory,
): WritingCoverMotif {
  // Only the archive social image has no article category.
  if (!category) return "writing";
  const text = title.toLowerCase();

  if (category === "life-notes") {
    if (/(home|hostel|heart|house)/.test(text)) return "home";
    if (/(company|friend|greatness|together)/.test(text)) return "company";
    if (/(chocolate|dessert|ganache)/.test(text)) return "cake";
    // A pencil starting a page also works for a new, unmatched note.
    return "uncertainty";
  }

  if (/(architect|monolith|frontend|magazine)/.test(text))
    return "architecture";
  if (/(shape|codebase|folder|structure)/.test(text)) return "structure";
  if (/(backend|server|request)/.test(text)) return "backend";

  return "growth";
}

export function getWritingCoverSpec(
  slug: string,
  title: string,
  category?: WritingCategory,
): WritingCoverSpec {
  const motif = inferWritingCoverMotif(title, category);

  return {
    motif,
    palette: WRITING_COVER_PALETTES[MOTIF_PALETTE[motif]],
    seed: hashString(slug),
  };
}

function coverId(
  slug: string,
  name: string,
  appearance: WritingCoverAppearance,
) {
  return `wc-${appearance}-${slug}-${name}`;
}

/** One line weight everywhere; hierarchy comes from ink opacity alone. */
const STROKE = 4;

const INK_LEVELS = {
  dark: { strong: 0.88, mid: 0.5, faint: 0.24 },
  light: { strong: 0.82, mid: 0.46, faint: 0.22 },
} as const;

type Ink = keyof (typeof INK_LEVELS)["dark"];

function createPen(
  palette: WritingCoverPalette,
  appearance: WritingCoverAppearance,
) {
  const levels = INK_LEVELS[appearance];
  const stroke = (ink: Ink) =>
    `fill="none" stroke="${palette.ink}" stroke-opacity="${levels[ink]}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`;

  return {
    line: (x1: number, y1: number, x2: number, y2: number, ink: Ink) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${stroke(ink)} />`,
    path: (d: string, ink: Ink) => `<path d="${d}" ${stroke(ink)} />`,
    accentPath: (d: string) =>
      `<path d="${d}" fill="none" stroke="${palette.accent}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round" />`,
    rect: (x: number, y: number, w: number, h: number, r: number, ink: Ink) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${stroke(ink)} />`,
    circle: (x: number, y: number, r: number, ink: Ink) =>
      `<circle cx="${x}" cy="${y}" r="${r}" ${stroke(ink)} />`,
    accentRect: (x: number, y: number, w: number, h: number, r: number) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${palette.accent}" />`,
    accentDot: (x: number, y: number, r: number) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${palette.accent}" />`,
    accentLine: (x1: number, y1: number, x2: number, y2: number) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${palette.accent}" stroke-width="${STROKE + 1}" stroke-linecap="round" />`,
  };
}

// Local coordinates start at the center of the cover. Draw the bends and
// overshoots by hand so the same marks survive every theme and crop.
function lifeNoteSketch(
  motif: "home" | "company" | "uncertainty" | "cake",
  pen: ReturnType<typeof createPen>,
) {
  switch (motif) {
    case "cake":
      // One spoon, a bite of layer cake and a scoop starting to melt.
      return [
        pen.path(
          "M-344 54 C-324 135 -146 181 -35 111 Q4 85 28 68 C119 32 270 -7 345 -38 C395 -59 370 -108 327 -90 C212 -43 98 11 2 34 M-56 51 Q-207 87 -344 54",
          "strong",
        ),
        pen.path(
          "M-293 88 Q-247 118 -182 117 M229 -30 Q278 -46 331 -69",
          "mid",
        ),
        pen.path("M-292 64 L-306 -44 Q-241 -69 -166 -84 L-139 -74", "strong"),
        pen.path(
          "M-305 -43 Q-226 -31 -156 -46 M-300 5 Q-216 19 -164 5 M-298 21 Q-227 35 -164 22",
          "mid",
        ),
        pen.path(
          "M-264 -11 l6 -3 M-203 -16 l4 2 M-234 49 l5 -2 M-179 42 l3 1",
          "mid",
        ),
        pen.path(
          "M-137 52 Q-174 42 -160 17 C-183 -38 -147 -111 -80 -109 C-21 -112 18 -57 -1 -3 Q23 19 0 34 C-12 41 -23 33 -26 51 C-28 83 -54 84 -56 59 C-58 39 -87 63 -104 50 Q-120 42 -137 52 Z",
          "strong",
        ),
        pen.path(
          "M-135 -47 Q-126 -73 -99 -77 M-94 26 q17 6 34 -4 M-28 -13 l-6 11 M-70 -132 Q-59 -181 -16 -191",
          "mid",
        ),
        pen.accentDot(-74, -126, 19),
        pen.path(
          "M-269 -88 C-298 -119 -243 -127 -267 -157 M-220 -111 q-14 -15 2 -32",
          "mid",
        ),
      ].join("");
    case "home":
      // The whistle of the pressure cooker on a call home.
      return [
        pen.path("M-286 175 Q-115 168 99 174 M112 175 l36 1", "faint"),
        pen.path(
          "M-225 -7 C-214 66 -231 158 -155 166 Q-47 176 61 165 C130 160 126 58 135 -10",
          "strong",
        ),
        pen.path("M-194 41 Q-193 128 -157 137 M-171 54 l2 27", "mid"),
        pen.path(
          "M-220 16 C-277 3 -313 5 -311 29 Q-311 44 -282 44 L-219 54 M130 13 Q216 8 310 -14 C356 -24 369 23 328 28 L129 51",
          "strong",
        ),
        pen.path("M283 8 q23 -5 38 -6 M132 28 l73 -8", "mid"),
        pen.path(
          "M-239 -26 Q-71 -17 146 -30 L144 -11 Q-25 1 -237 -7 Z M-217 -26 Q-186 -68 -56 -70 Q75 -73 126 -29",
          "strong",
        ),
        pen.path(
          "M-162 -40 Q-139 -51 -102 -52 M-58 -70 l-1 -19 M-36 -70 l-1 -20",
          "mid",
        ),
        pen.path(
          "M-74 -90 Q-81 -126 -66 -127 L-31 -130 Q-15 -130 -20 -92 Z",
          "strong",
        ),
        pen.accentPath(
          "M-49 -155 C-98 -207 36 -213 5 -164 C-16 -133 -71 -203 25 -238",
        ),
        pen.path(
          "M-95 -145 l-18 -18 M-118 -131 l-15 -5 M27 -143 l15 -11",
          "mid",
        ),
      ].join("");
    case "company":
      // Two friends leaning together, framed like a museum portrait.
      return [
        pen.path(
          "M-268 -193 Q-38 -189 268 -200 Q263 -18 274 158 Q-7 150 -264 162 Q-273 -41 -268 -193 Z",
          "strong",
        ),
        pen.path(
          "M-239 -164 Q-5 -159 238 -171 L244 129 Q41 122 -236 133 Z M-268 -193 l29 29 M268 -200 l-30 29 M274 158 l-30 -29 M-264 162 l28 -29",
          "mid",
        ),
        pen.path("M-43 183 l90 -2 -1 23 -90 3 Z", "mid"),
        pen.path(
          "M-114 -34 C-123 -75 -82 -116 -42 -98 Q-8 -94 -7 -56 C-2 -12 -26 12 -59 11 Q-98 11 -114 -34 Z M-108 -73 C-159 -99 -98 -151 -82 -98",
          "strong",
        ),
        pen.path("M-98 -59 Q-84 -83 -64 -80 M-103 -42 Q-96 -56 -87 -60", "mid"),
        pen.path(
          "M7 -48 Q-5 -70 14 -79 Q8 -103 34 -102 Q46 -126 68 -109 Q94 -119 101 -95 Q128 -93 117 -65 C126 -23 99 3 70 2 Q17 2 7 -48 Z",
          "strong",
        ),
        pen.path("M28 -75 q3 -12 18 -10 M78 -92 l6 6", "mid"),
        pen.path(
          "M-177 130 Q-174 57 -112 39 Q-97 34 -88 4 M-33 7 Q-31 31 -5 40 L28 26 Q42 20 44 -2 M95 -5 Q96 20 122 28 Q174 39 180 127",
          "strong",
        ),
        pen.path("M-118 87 l-4 43 M121 79 l4 46 M-2 76 l-3 51", "mid"),
        pen.accentPath(
          "M-136 53 C-78 86 -29 44 8 40 Q75 27 118 49 C148 64 132 77 117 70 C70 55 29 60 -13 76 Q-87 111 -131 89",
        ),
      ].join("");
    case "uncertainty":
      // A pencil starts the first line on a dog-eared page.
      return [
        pen.path(
          "M137 -139 Q-75 -148 -273 -122 Q-258 20 -232 188 Q-18 156 176 164 L235 99 Q233 32 225 -107",
          "strong",
        ),
        pen.path(
          "M176 164 Q190 132 176 99 Q211 107 235 99 M-224 205 Q-6 173 129 181",
          "mid",
        ),
        pen.path(
          "M-2 19 L42 -54 Q142 -143 250 -230 C274 -247 323 -194 300 -172 Q191 -81 96 -1 Z",
          "strong",
        ),
        pen.path(
          "M43 -54 Q69 -68 65 -33 Q98 -41 96 -1 M65 -33 L230 -173 M205 -193 Q240 -175 255 -134 M222 -207 Q251 -192 272 -149",
          "mid",
        ),
        pen.path("M13 -4 l14 16 M-1 19 l21 -16 M-3 19 l25 -11", "strong"),
        pen.accentPath(
          "M-215 36 C-190 32 -171 17 -160 -7 C-142 -53 -119 7 -167 29 C-201 45 -101 36 -91 14 Q-89 39 -66 22 Q-51 11 -43 20 Q-30 29 -2 19",
        ),
      ].join("");
  }
}

/**
 * Motifs stay inside a centered ~760×460 box so they survive both the
 * 16:10 card crop and the 2.2:1 article header crop.
 */
function motifMarkup(
  motif: WritingCoverMotif,
  pen: ReturnType<typeof createPen>,
  width: number,
  height: number,
) {
  const cx = width / 2;
  const cy = height / 2;

  switch (motif) {
    case "home":
    case "company":
    case "uncertainty":
    case "cake":
      return `<g transform="translate(${cx} ${cy})">${lifeNoteSketch(motif, pen)}</g>`;
    case "growth": {
      // A quiet ascent: three marks climbing, the last one lit.
      return [
        pen.line(cx, cy + 210, cx, cy - 210, "faint"),
        pen.circle(cx, cy + 110, 18, "mid"),
        pen.circle(cx, cy, 18, "strong"),
        pen.accentDot(cx, cy - 110, 20),
      ].join("");
    }
    case "writing": {
      // An open spread — two pages, one sentence begun.
      const top = cy - 160;
      return [
        pen.rect(cx - 280, top, 250, 320, 8, "mid"),
        pen.rect(cx + 30, top, 250, 320, 8, "strong"),
        pen.line(cx - 240, top + 64, cx - 70, top + 64, "faint"),
        pen.line(cx - 240, top + 104, cx - 100, top + 104, "faint"),
        pen.line(cx - 240, top + 144, cx - 130, top + 144, "faint"),
        pen.accentLine(cx + 70, top + 64, cx + 210, top + 64),
      ].join("");
    }
    case "structure": {
      // A file tree — a place for everything, and a smaller place inside.
      const ox = cx - 228;
      const bar = 48;
      const half = bar / 2;
      const rows = [cy - 200, cy - 100, cy, cy + 100, cy + 200];
      const trunk = ox + 36;
      const branch = ox + 136;
      const depth1 = ox + 96;
      const depth2 = ox + 186;

      return [
        pen.line(trunk, rows[0] + half + 12, trunk, rows[4], "faint"),
        pen.line(branch, rows[1] + half + 12, branch, rows[3], "faint"),
        pen.line(trunk, rows[1], depth1 - 14, rows[1], "faint"),
        pen.line(trunk, rows[4], depth1 - 14, rows[4], "faint"),
        pen.line(branch, rows[2], depth2 - 14, rows[2], "faint"),
        pen.line(branch, rows[3], depth2 - 14, rows[3], "faint"),
        pen.rect(ox, rows[0] - half, 140, bar, 12, "strong"),
        pen.rect(depth1, rows[1] - half, 300, bar, 12, "mid"),
        pen.rect(depth2, rows[2] - half, 240, bar, 12, "mid"),
        pen.accentRect(depth2, rows[3] - half, 170, bar, 12),
        pen.rect(depth1, rows[4] - half, 360, bar, 12, "mid"),
      ].join("");
    }
    case "architecture": {
      // A magazine page on the left, independently composed modules on the right.
      const pageW = 200;
      const pageH = 380;
      const pageX = cx - 330;
      const pageY = cy - pageH / 2;
      const tile = 104;
      const tileGap = 24;
      const clusterX = cx + 80;
      const clusterY = cy - tile - tileGap / 2;

      return [
        pen.rect(pageX, pageY, pageW, pageH, 10, "strong"),
        pen.line(pageX + 32, pageY + 52, pageX + pageW - 32, pageY + 52, "mid"),
        pen.line(
          pageX + 32,
          pageY + 92,
          pageX + pageW - 56,
          pageY + 92,
          "faint",
        ),
        pen.line(
          pageX + 32,
          pageY + 126,
          pageX + pageW - 44,
          pageY + 126,
          "faint",
        ),
        pen.rect(pageX + 32, pageY + 172, pageW - 64, 168, 6, "faint"),
        pen.line(pageX + pageW + 40, cy, clusterX - 40, cy, "faint"),
        pen.rect(clusterX, clusterY, tile, tile, 14, "strong"),
        pen.accentRect(clusterX + tile + tileGap, clusterY, tile, tile, 14),
        pen.rect(clusterX, clusterY + tile + tileGap, tile, tile, 14, "mid"),
        pen.rect(
          clusterX + tile + tileGap,
          clusterY + tile + tileGap,
          tile,
          tile,
          14,
          "mid",
        ),
      ].join("");
    }
    case "backend": {
      // A request leaves the client, the server does the work, a response returns.
      const ox = cx + 20;
      const serverX = ox + 90;
      const serverW = 230;
      const serverH = 300;
      const serverY = cy - serverH / 2;
      const lineFrom = ox - 170;
      const lineTo = serverX - 36;

      return [
        pen.rect(ox - 380, cy - 80, 170, 120, 14, "strong"),
        pen.line(ox - 295, cy + 40, ox - 295, cy + 80, "mid"),
        pen.line(ox - 335, cy + 80, ox - 255, cy + 80, "mid"),
        pen.line(lineFrom, cy - 26, lineTo, cy - 26, "mid"),
        pen.path(
          `M ${lineTo - 16} ${cy - 40} L ${lineTo} ${cy - 26} L ${lineTo - 16} ${cy - 12}`,
          "mid",
        ),
        pen.line(lineTo, cy + 26, lineFrom, cy + 26, "faint"),
        pen.path(
          `M ${lineFrom + 16} ${cy + 12} L ${lineFrom} ${cy + 26} L ${lineFrom + 16} ${cy + 40}`,
          "faint",
        ),
        pen.rect(serverX, serverY, serverW, serverH, 18, "strong"),
        pen.line(serverX, cy - 50, serverX + serverW, cy - 50, "faint"),
        pen.line(serverX, cy + 50, serverX + serverW, cy + 50, "faint"),
        pen.circle(serverX + serverW - 44, cy - 100, 7, "mid"),
        pen.circle(serverX + serverW - 44, cy + 100, 7, "mid"),
        pen.accentRect(serverX + 34, cy - 16, 96, 32, 8),
      ].join("");
    }
  }
}

// Short, uneven strands in the paper, not part of the illustration's ink.
function paperFibers(id: string, dark: boolean) {
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="268" height="213" patternTransform="rotate(-11)">
      <path fill="none" stroke="${dark ? "#f6e8cd" : "#77532b"}" stroke-opacity="${dark ? 0.1 : 0.14}" stroke-width="1.6" stroke-linecap="round"
        d="M12 24 q6 2 11 -1 M72 11 l-3 5 M136 33 q4 -4 11 -4 M192 17 l5 1 M237 43 l-4 -7
           M49 68 l7 -3 M101 49 q-2 4 0 7 M166 76 l6 2 M201 55 l-2 4 M249 89 q-6 0 -10 3
           M22 115 l3 4 M84 107 q3 -3 9 -2 M130 90 l-1 5 M184 123 l8 -4 M216 105 l3 1
           M41 159 q4 0 8 4 M65 135 l3 -2 M122 147 l6 -5 M156 166 l3 6 M249 137 l-8 1
           M17 197 l5 -2 M97 186 l-4 -6 M139 204 l4 -1 M187 189 q3 2 10 1 M224 166 l4 4" />
    </pattern>`;
}

export function generateWritingCoverSvg({
  slug,
  title,
  category,
  social = false,
  appearance = "dark",
}: {
  slug: string;
  title: string;
  category?: WritingCategory;
  social?: boolean;
  appearance?: WritingCoverAppearance;
}) {
  const { width, height } = WRITING_COVER_VIEWBOX;
  const motif = inferWritingCoverMotif(title, category);
  const palette =
    appearance === "light"
      ? WRITING_COVER_PALETTES_LIGHT[MOTIF_PALETTE[motif]]
      : WRITING_COVER_PALETTES[MOTIF_PALETTE[motif]];
  const pen = createPen(palette, appearance);
  const grainId = coverId(slug, "grain", appearance);
  const fibersId = coverId(slug, "fibers", appearance);
  const glowId = coverId(slug, "glow", appearance);
  const sheenId = coverId(slug, "sheen", appearance);
  const isDark = appearance === "dark";
  const paper = category === "life-notes";
  const drawing = motifMarkup(motif, pen, width, height);
  // Leave room for two title lines in article previews without moving the paper.
  const artwork =
    social && category
      ? `<g transform="translate(${width * 0.05} -110) scale(0.9)">${drawing}</g>`
      : drawing;

  const surfaceDefs = paper
    ? paperFibers(fibersId, isDark)
    : `<radialGradient id="${glowId}" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="${isDark ? 0.16 : 0.1}" />
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${sheenId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="${isDark ? 0.04 : 0.3}" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>`;
  const background = paper
    ? `<rect width="${width}" height="${height}" fill="${isDark ? "#22211f" : "#f7efdd"}" />
  <rect width="${width}" height="${height}" fill="url(#${fibersId})" />`
    : `<rect width="${width}" height="${height}" fill="${palette.bg}" />
  <rect width="${width}" height="${height}" fill="url(#${sheenId})" />
  <rect width="${width}" height="${height}" fill="url(#${glowId})" />`;
  const grainOpacity = paper ? 0.11 : isDark ? 0.035 : 0.04;
  const grain = `<rect width="${width}" height="${height}" filter="url(#${grainId})" opacity="${grainOpacity}" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true">
  <defs>
    <filter id="${grainId}">
      <feTurbulence type="fractalNoise" baseFrequency="${paper ? 0.38 : 0.8}" numOctaves="4" stitchTiles="stitch" result="noise" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    ${surfaceDefs}
  </defs>
  ${background}
  ${paper ? grain : artwork}
  ${paper ? artwork : grain}
</svg>`;
}
