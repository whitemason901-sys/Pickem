import Link from "next/link";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  tone?: "deep" | "ivory";
  /** Wrap in a link to the home page. Pass null for a plain mark. */
  href?: string | null;
  className?: string;
};

// Font size of the script; everything else is sized in em from it.
const sizes = { sm: "text-[2.1rem]", md: "text-[2.9rem]", lg: "text-[5rem] md:text-[7rem]" };

/**
 * The Emissaries wordmark: a bold connected script under a straight
 * "roofline" bar, over a tracked "REAL ESTATE". Text-based, so it stays sharp
 * at any size. The bar is sized in em so it scales with the script.
 */
export function Logo({ size = "md", tone = "deep", href = "/", className = "" }: LogoProps) {
  const color = tone === "ivory" ? "text-ivory" : "text-deep";
  const mark = (
    <span className={`inline-flex flex-col items-center leading-none ${color} ${sizes[size]} ${className}`}>
      <span className="relative block pr-[0.04em] pt-[0.08em] font-script leading-[0.95]">
        emissaries
        <span aria-hidden className="absolute -right-[0.28em] left-[1.55em] top-[0.25em] h-[0.075em] bg-current" />
      </span>
      <span className="mt-[0.16em] pl-[0.5em] font-display text-[0.165em] font-semibold uppercase tracking-[0.5em]">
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
