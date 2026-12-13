import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export type Step = { title: string; body: string };

/**
 * A sticky heading on the left, a quiet numbered path on the right.
 * Reads as a journey rather than a grid of boxes.
 */
export function ProcessSteps({ heading, steps }: { heading: ReactNode; steps: Step[] }) {
  return (
    <div className="grid gap-14 md:grid-cols-12 md:gap-10">
      <div className="md:col-span-5">
        <div className="md:sticky md:top-32">{heading}</div>
      </div>
      <ol className="relative md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
        <span aria-hidden className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-gradient-to-b from-sky via-mist/60 to-transparent" />
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 60} className="relative pb-12 pl-20 last:pb-0">
            <span className="absolute left-0 top-0 flex size-11 items-center justify-center rounded-full border border-mist/60 bg-ivory font-serif text-lg italic text-deep">
              {i + 1}
            </span>
            <h3 className="font-serif text-[1.75rem] leading-tight text-navy">{s.title}</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-slate">{s.body}</p>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
