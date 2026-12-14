import { Reveal } from "./Reveal";

export type Step = { title: string; body: string };

/** A ruled table of steps: number, title, description. */
export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="border-b border-depth/15">
      {steps.map((s, i) => (
        <Reveal
          as="li"
          key={s.title}
          delay={i * 60}
          className="grid gap-3 border-t border-depth/15 py-9 md:grid-cols-12 md:gap-8 md:py-11"
        >
          <span className="font-display text-sm font-semibold tabular-nums text-structure md:col-span-1 md:pt-2">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="display text-[1.85rem] md:col-span-4 md:text-[2.1rem]">{s.title}</h3>
          <p className="max-w-xl text-[1.05rem] leading-relaxed text-integrity/75 md:col-span-7 md:pt-1.5">{s.body}</p>
        </Reveal>
      ))}
    </ol>
  );
}
