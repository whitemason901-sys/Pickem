import type { ReactNode } from "react";
import { Container } from "./Section";

/** Inner-page hero: a flat Serenity band with straight edges and a big headline. */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <section className="on-serenity border-b border-integrity/10 bg-serenity">
      <Container className="pb-20 pt-36 md:pb-28 md:pt-44">
        <div className="animate-rise flex items-center gap-4">
          <span aria-hidden className="bar animate-draw" />
          <p className="eyebrow">{eyebrow}</p>
        </div>
        <h1 className="display animate-rise mt-7 max-w-4xl text-[3rem] sm:text-6xl md:text-[5.25rem]" style={{ ["--rise-delay" as string]: "100ms" }}>
          {title}
        </h1>
        {intro && (
          <p className="lede animate-rise mt-7 max-w-2xl" style={{ ["--rise-delay" as string]: "200ms" }}>
            {intro}
          </p>
        )}
      </Container>
    </section>
  );
}
