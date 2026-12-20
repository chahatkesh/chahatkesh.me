import { ImageResponse } from "next/og";
import config from "~/config";
import { BRAND_ACCENT_HEX, BACKGROUND_HEX } from "~/constants";
import { OG_SANS, ogSansFonts } from "~/lib/og-fonts";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

/** Supporting copy can wrap to two lines inside the banner. */
const OG_LINE_MAX_LENGTH = 140;

const FRAME = "rgba(255,255,255,0.18)";
const MUTED = "rgba(255,255,255,0.7)";
const FACT = "rgba(255,255,255,0.82)";

interface OGTemplateProps {
  title: string;
  /** Small section label, top-right. */
  eyebrow?: string;
  /** One or two supporting lines under the title. */
  line?: string;
  /** Short facts in the banner footer. Four at most. */
  facts?: string[];
}

function titleSize(title: string) {
  const length = title.trim().length;
  if (length > 64) return 44;
  if (length > 42) return 52;
  if (length > 24) return 64;
  return 72;
}

function clipLine(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= OG_LINE_MAX_LENGTH) return normalized;

  const sliced = normalized.slice(0, OG_LINE_MAX_LENGTH);
  const lastSpace = sliced.lastIndexOf(" ");
  const clipped = (lastSpace > 48 ? sliced.slice(0, lastSpace) : sliced).trim();
  return `${clipped}...`;
}

export function normalizeOgFacts(facts?: string[]) {
  return (facts ?? [])
    .map((fact) => fact.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 4);
}

export function ogCount(count: number, singular: string, plural?: string) {
  const label = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${label}`;
}

export function generateOGImageResponse({
  title,
  eyebrow,
  line,
  facts,
}: OGTemplateProps) {
  const label = eyebrow?.trim();
  const supporting = line ? clipLine(line) : "";
  const footer = normalizeOgFacts(facts);

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        backgroundColor: BACKGROUND_HEX,
        color: "#fff",
        fontFamily: OG_SANS,
        padding: 28,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          border: `1px solid ${FRAME}`,
          position: "relative",
          padding: "40px 52px 44px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 10,
                height: 10,
                backgroundColor: BRAND_ACCENT_HEX,
                marginRight: 14,
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 400,
                letterSpacing: "0.04em",
                color: MUTED,
              }}
            >
              {config.domainName}
            </div>
          </div>
          {label ? (
            <div
              style={{
                display: "flex",
                fontSize: 18,
                fontWeight: 500,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: BRAND_ACCENT_HEX,
              }}
            >
              {label}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            paddingTop: 36,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: titleSize(title),
              fontWeight: 500,
              letterSpacing: "-0.035em",
              lineHeight: 1.02,
              color: "#fff",
              maxWidth: 980,
            }}
          >
            {title}
          </div>
          {supporting ? (
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: 26,
                fontWeight: 400,
                lineHeight: 1.35,
                color: MUTED,
                maxWidth: 900,
              }}
            >
              {supporting}
            </div>
          ) : null}
        </div>

        {footer.length > 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 32,
              paddingTop: 22,
              borderTop: `1px solid ${FRAME}`,
            }}
          >
            {footer.map((fact, index) => (
              <div
                key={`${fact}-${index}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {index > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      width: 4,
                      height: 4,
                      borderRadius: 4,
                      backgroundColor: BRAND_ACCENT_HEX,
                      marginLeft: 16,
                      marginRight: 16,
                    }}
                  />
                ) : null}
                <div
                  style={{
                    display: "flex",
                    fontSize: 20,
                    fontWeight: 400,
                    color: FACT,
                  }}
                >
                  {fact}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 4,
            backgroundColor: BRAND_ACCENT_HEX,
          }}
        />
      </div>
    </div>,
    {
      ...OG_IMAGE_SIZE,
      fonts: ogSansFonts,
    },
  );
}
