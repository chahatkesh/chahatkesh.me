import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { FaXTwitter } from "react-icons/fa6";
import { ImagePreview } from "~/components/sections/image-preview";

export const badgeClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-0.5 align-middle text-[0.88em] font-medium leading-none text-foreground focus-visible:outline-ring";

export function PreviewBadge({
  name,
  logo,
  href,
  tint,
  preview,
  social = false,
}: {
  name: string;
  logo?: StaticImageData | string;
  href?: string;
  tint: string;
  preview?: ReactNode;
  social?: boolean;
}) {
  const content = (
    <>
      {social ? (
        <>
          <FaXTwitter aria-hidden="true" className="size-4" />
          <span className="sr-only">X </span>
        </>
      ) : (
        logo && (
          <Image
            src={logo}
            alt=""
            width={16}
            height={16}
            className="size-4 rounded-sm object-contain"
          />
        )
      )}
      {name}
    </>
  );
  const className = `${badgeClass} ${tint}`;
  if (!preview) return <span className={className}>{content}</span>;

  return (
    <ImagePreview
      label={`${name} image preview`}
      preview={preview}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {content}
    </ImagePreview>
  );
}
