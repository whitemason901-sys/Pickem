import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "primary" | "outline" | "light" | "ghost-light" | "text";

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full text-[0.82rem] font-semibold tracking-[0.06em] transition-all duration-500 ease-[var(--ease-soft)]";

const variants: Record<Variant, string> = {
  primary: "bg-deep text-ivory px-7 py-3.5 hover:bg-navy shadow-[0_10px_30px_-12px_rgba(34,56,74,0.5)]",
  outline: "border border-deep/40 text-deep px-7 py-3.5 hover:border-deep hover:bg-deep hover:text-ivory",
  light: "bg-ivory text-navy px-7 py-3.5 hover:bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]",
  "ghost-light": "border border-ivory/60 text-ivory px-7 py-3.5 backdrop-blur-[2px] hover:bg-ivory/15 hover:border-ivory",
  text: "text-deep px-0 py-1 underline-offset-[6px] decoration-mist hover:underline",
};

type Props = {
  href: string;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ href, variant = "primary", arrow = false, className = "", children }: Props) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1"
          strokeWidth={1.6}
        />
      )}
    </Link>
  );
}

export const buttonClasses = (variant: Variant = "primary") => `${base} ${variants[variant]}`;
