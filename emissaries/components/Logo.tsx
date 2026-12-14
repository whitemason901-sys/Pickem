import Link from "next/link";
import { WORDMARK_PATH, WORDMARK_VIEWBOX } from "./wordmark";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  tone?: "depth" | "clarity";
  /** Wrap in a link to the home page. Pass null for a plain mark. */
  href?: string | null;
  className?: string;
};

// Height of the script wordmark; the label is sized in em from it.
const sizes = { sm: "text-[25px]", md: "text-[34px]", lg: "text-[64px] md:text-[96px]" };

/**
 * The Emissaries logo: the traced script wordmark over a tracked
 * "REAL ESTATE". Vector, so it stays sharp at any size, and coloured with
 * currentColor so it follows the site palette.
 */
export function Logo({ size = "md", tone = "depth", href = "/", className = "" }: LogoProps) {
  const color = tone === "clarity" ? "text-clarity" : "text-depth";
  const mark = (
    <span className={`inline-flex flex-col items-center leading-none ${color} ${sizes[size]} ${className}`}>
      <svg
        viewBox={WORDMARK_VIEWBOX}
        className="block h-[1em] w-auto"
        role={href === null ? "img" : undefined}
        aria-label={href === null ? "emissaries" : undefined}
        aria-hidden={href === null ? undefined : true}
      >
        <path fill="currentColor" fillRule="evenodd" d={WORDMARK_PATH} />
      </svg>
      <span className="mt-[0.42em] pl-[0.5em] font-display text-[0.25em] font-semibold uppercase tracking-[0.5em]">
        Real Estate
      </span>
    </span>
  );
  if (href === null) return mark;
  return (
    <Link href={href} aria-label="Emissaries Real Estate, home" className="inline-block rounded-md">
      {mark}
    </Link>
  );
}
