import { cn } from "~/lib/utils";
import type { WritingCategory } from "~/lib/writing";
import { generateWritingCoverSvg } from "~/lib/writing-cover";

type WritingCoverProps = {
  slug: string;
  title: string;
  category: WritingCategory;
  className?: string;
};

export function WritingCover({ className, ...cover }: WritingCoverProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative size-full [&_svg]:block [&_svg]:size-full",
        className,
      )}
    >
      <div
        className="absolute inset-0 light:hidden"
        dangerouslySetInnerHTML={{
          __html: generateWritingCoverSvg({ ...cover, appearance: "dark" }),
        }}
      />
      <div
        className="absolute inset-0 hidden light:block"
        dangerouslySetInnerHTML={{
          __html: generateWritingCoverSvg({ ...cover, appearance: "light" }),
        }}
      />
    </div>
  );
}
