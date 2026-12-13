import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** Consistent eyebrow + display headline + optional intro. */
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
    <Reveal className={`${center ? "mx-auto text-center" : ""} max-w-2xl ${className}`}>
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      <Tag className="display text-[2.5rem] sm:text-5xl md:text-[3.6rem]">{title}</Tag>
      {intro && <div className={`lede mt-6 ${center ? "mx-auto" : ""} max-w-xl`}>{intro}</div>}
    </Reveal>
  );
}

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-[1320px] px-6 sm:px-10 lg:px-14 ${className}`}>{children}</div>;
}
