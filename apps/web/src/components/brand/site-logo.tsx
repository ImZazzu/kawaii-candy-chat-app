import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND_LOGO_ALT, BRAND_LOGO_HEIGHT, BRAND_LOGO_PATH, BRAND_LOGO_WIDTH } from "@kawaii/core/config/brand";

type SiteLogoSize = "sm" | "md" | "lg";

/** Logo height leaves 8px padding above/below inside the nav bar (py-2 on wrapper). */
const sizeClasses: Record<SiteLogoSize, string> = {
  sm: "h-8 w-auto max-w-full sm:h-12",
  md: "h-8 w-auto max-w-full sm:h-12",
  lg: "h-10 w-auto max-w-full sm:h-12",
};

const wrapperClass = "inline-flex min-w-0 max-w-full shrink items-center py-2";

interface SiteLogoProps {
  href?: string;
  size?: SiteLogoSize;
  className?: string;
  priority?: boolean;
}

export function SiteLogo({ href, size = "md", className, priority }: SiteLogoProps) {
  const image = (
    <Image
      src={BRAND_LOGO_PATH}
      alt={BRAND_LOGO_ALT}
      width={BRAND_LOGO_WIDTH}
      height={BRAND_LOGO_HEIGHT}
      priority={priority}
      className={cn(sizeClasses[size], "block object-contain object-left", className)}
    />
  );

  if (!href) {
    return <span className={wrapperClass}>{image}</span>;
  }

  return (
    <Link href={href} className={wrapperClass}>
      {image}
    </Link>
  );
}
