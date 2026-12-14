import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "link";

const variants: Record<Variant, string> = {
  primary:
    "rounded-full bg-depth px-6 py-3 text-[0.95rem] font-medium text-clarity transition-colors duration-300 hover:bg-integrity",
  secondary:
    "rounded-full border border-depth px-6 py-3 text-[0.95rem] font-medium text-depth transition-colors duration-300 hover:bg-depth hover:text-clarity",
  // Apple-style text link with a chevron
  link: "group text-[1.05rem] text-depth hover:underline underline-offset-4",
};

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-1 ${variants[variant]} ${className}`}>
      {children}
      {variant === "link" && (
        <ChevronRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
      )}
    </Link>
  );
}
