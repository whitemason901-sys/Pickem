import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** Eyebrow (with the brand bar) + display headline + optional intro. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className = "",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  const center = align === "center";
  return (
    <Reveal className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <div className={`mb-6 flex items-center gap-4 ${center ? "justify-center" : ""}`}>
          <span aria-hidden className="bar" />
          <p className="eyebrow">{eyebrow}</p>
        </div>
      )}
      <Tag className="display text-[2.6rem] sm:text-5xl md:text-[3.75rem]">{title}</Tag>
      {intro && <div className={`lede mt-6 max-w-2xl ${center ? "mx-auto" : ""}`}>{intro}</div>}
    </Reveal>
  );
}

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-[1180px] px-6 sm:px-10 ${className}`}>{children}</div>;
}

/** A full-width hairline. */
export function Rule({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-depth/15 ${className}`} />;
}
