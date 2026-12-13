import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { Wave } from "./Wave";

/**
 * Shorter, editorial hero for inner pages. The headline sits low and left,
 * and the image settles in slowly on load.
 */
export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  intro,
  waveFill = "#f8f7f3",
  position = "center",
}: {
  image: StaticImageData;
  alt: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  waveFill?: string;
  position?: string;
}) {
  return (
    <section data-hero className="relative isolate flex min-h-[78svh] items-end overflow-hidden md:min-h-[86svh]">
      <Image
        src={image}
        alt={alt}
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="animate-settle -z-20 object-cover"
        style={{ objectPosition: position }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/80 via-navy/30 to-navy/15" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/45 via-navy/5 to-transparent" />
      <div className="mx-auto w-full max-w-[1320px] px-6 pb-24 pt-40 sm:px-10 md:pb-32 lg:px-14">
        <p className="animate-rise mb-5 text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-ivory/90">{eyebrow}</p>
        <h1 className="animate-rise display max-w-3xl text-[2.9rem] !text-ivory sm:text-6xl md:text-[4.8rem]" style={{ ["--rise-delay" as string]: "120ms" }}>
          {title}
        </h1>
        {intro && (
          <div className="animate-rise mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/85" style={{ ["--rise-delay" as string]: "240ms" }}>
            {intro}
          </div>
        )}
      </div>
      <Wave fill={waveFill} className="absolute inset-x-0 -bottom-px" />
    </section>
  );
}
