import Image from "next/image";
import Link from "next/link";
import nitj from "~/assets/images/experience/NITJ.png";
import { badgeClass } from "./preview-badge";

export function NitjBadge() {
  return (
    <Link
      href="/about/journey/btech"
      className={`${badgeClass} bg-blue-500/15`}
    >
      <Image
        src={nitj}
        alt=""
        width={16}
        height={16}
        className="size-4 object-contain"
      />
      NIT Jalandhar
    </Link>
  );
}
