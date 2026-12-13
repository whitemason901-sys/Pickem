import Link from "next/link";

type LogoProps = {
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "navy" | "ivory";
  /** Wrap in a link to the home page. */
  href?: string | null;
  className?: string;
};

const sizes = {
  sm: { script: "text-[2rem]", label: "text-[0.5rem] tracking-[0.46em] -mt-1" },
  md: { script: "text-[2.6rem]", label: "text-[0.58rem] tracking-[0.5em] -mt-1.5" },
  lg: { script: "text-[3.6rem]", label: "text-[0.72rem] tracking-[0.52em] -mt-2" },
  xl: { script: "text-[5.5rem] md:text-[7rem]", label: "text-[0.9rem] md:text-[1.1rem] tracking-[0.55em] -mt-3" },
};

/**
 * The Emissaries wordmark: a flowing lowercase script over a tracked,
 * structured "REAL ESTATE". Text-based so it stays sharp at any size.
 */
export function Logo({ size = "md", tone = "navy", href = "/", className = "" }: LogoProps) {
  const s = sizes[size];
  const color = tone === "ivory" ? "text-ivory" : "text-navy";
  const mark = (
    <span className={`inline-flex flex-col items-center leading-none ${color} ${className}`}>
      <span className={`font-script ${s.script} leading-[1.15] pr-[0.06em]`}>emissaries</span>
      {/* padding-left balances the trailing letter-spacing so the label centers optically */}
      <span className={`font-sans font-semibold uppercase ${s.label} pl-[0.5em]`}>Real Estate</span>
    </span>
  );
  if (href === null) return mark;
  return (
    <Link href={href} aria-label="Emissaries Real Estate, home" className="inline-block rounded-md">
      {mark}
    </Link>
  );
}
