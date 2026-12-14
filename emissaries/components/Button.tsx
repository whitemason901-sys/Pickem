import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "link";

const variants: Record<Variant, string> = {
  primary:
    "rounded-full bg-deep px-6 py-3 text-[0.95rem] font-medium text-ivory transition-colors duration-300 hover:bg-navy",
  secondary:
    "rounded-full border border-deep px-6 py-3 text-[0.95rem] font-medium text-deep transition-colors duration-300 hover:bg-deep hover:text-ivory",
  // Apple-style text link with a chevron
  link: "group text-[1.05rem] text-deep hover:underline underline-offset-4",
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
