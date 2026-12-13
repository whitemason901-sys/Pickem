import type { ReactNode } from "react";
import { Horizon } from "./Wave";

/** Type-only hero: a soft powder-to-ivory wash with the page's headline. */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-powder via-ice to-ivory">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-20 size-[480px] rounded-full bg-sky/50 blur-3xl" />
      <div className="relative mx-auto w-full max-w-[1320px] px-6 pb-20 pt-40 sm:px-10 md:pb-28 md:pt-52 lg:px-14">
        <p className="eyebrow animate-rise">{eyebrow}</p>
        <h1 className="display animate-rise mt-6 max-w-4xl text-[3rem] sm:text-6xl md:text-[5.2rem]" style={{ ["--rise-delay" as string]: "120ms" }}>
          {title}
        </h1>
        {intro && (
          <p className="lede animate-rise mt-7 max-w-xl" style={{ ["--rise-delay" as string]: "240ms" }}>
            {intro}
          </p>
        )}
        <Horizon className="animate-rise mt-10 h-6 w-40 text-mist" />
      </div>
    </section>
  );
}
