/* eslint-disable @next/next/no-img-element -- ImageResponse cannot use next/image */
import { ImageResponse } from "next/og";
import config from "~/config";
import { BRAND_ACCENT_HEX } from "~/constants";
import { OG_SERIF, OG_SANS, ogWritingFonts } from "~/lib/og-fonts";
import { normalizeOgFacts, OG_IMAGE_SIZE } from "~/lib/og-template";
import type { WritingCategory } from "~/lib/writing";
import { generateWritingCoverSvg } from "~/lib/writing-cover";

const WRITING_LINE_MAX_LENGTH = 78;

function svgDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function writingTitleSize(title: string) {
  const length = title.trim().length;
  if (length > 48) return 44;
  if (length > 32) return 52;
  return 60;
}

function clipWritingLine(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= WRITING_LINE_MAX_LENGTH) return normalized;

  const sliced = normalized.slice(0, WRITING_LINE_MAX_LENGTH);
  const lastSpace = sliced.lastIndexOf(" ");
  const clipped = (lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim();
  return `${clipped}...`;
}

export function generateWritingOGImage({
  title,
  subtitle,
  slug,
  category,
  facts,
}: {
  title: string;
  subtitle?: string;
  slug: string;
  category?: WritingCategory;
  facts?: string[];
}) {
  const cover = svgDataUri(
    generateWritingCoverSvg({ slug, title, category, social: true }),
  );
  const supporting = subtitle ? clipWritingLine(subtitle) : "";
  const footer = normalizeOgFacts(facts);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        backgroundColor: "#0b0d0d",
        fontFamily: OG_SANS,
      }}
    >
      <img
        src={cover}
        alt=""
        width={OG_IMAGE_SIZE.width}
        height={OG_IMAGE_SIZE.height}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: OG_IMAGE_SIZE.width,
          height: OG_IMAGE_SIZE.height,
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundImage:
            "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.7) 20%, rgba(0,0,0,0.22) 46%, rgba(0,0,0,0) 72%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              color: "rgba(244,240,232,0.78)",
              fontSize: 16,
              fontWeight: 500,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 8,
                height: 8,
                backgroundColor: BRAND_ACCENT_HEX,
                marginRight: 12,
              }}
            />
            <div style={{ display: "flex" }}>Writing</div>
          </div>
          <div
            style={{
              display: "flex",
              color: "rgba(244,240,232,0.55)",
              fontSize: 18,
              fontWeight: 400,
              letterSpacing: "0.04em",
            }}
          >
            {config.domainName}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: OG_SERIF,
              fontSize: writingTitleSize(title),
              lineHeight: 1.12,
              color: "#f4f0e8",
              letterSpacing: "-0.02em",
              maxWidth: "90%",
            }}
          >
            {title}
          </div>
          {supporting ? (
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: 22,
                lineHeight: 1.4,
                color: "rgba(244,240,232,0.68)",
                maxWidth: "78%",
              }}
            >
              {supporting}
            </div>
          ) : null}
          {footer.length > 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: 22,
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
                        marginLeft: 14,
                        marginRight: 14,
                      }}
                    />
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      fontSize: 18,
                      color: "rgba(244,240,232,0.78)",
                    }}
                  >
                    {fact}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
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
    </div>,
    {
      ...OG_IMAGE_SIZE,
      fonts: ogWritingFonts,
    },
  );
}
