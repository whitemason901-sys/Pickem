import Image from "next/image";
import Link from "next/link";
import type { Agent } from "@/content/agents";

/** Arch-framed portrait card. The whole card links to the profile. */
export function AgentCard({ agent, tone = "ivory" }: { agent: Agent; tone?: "ivory" | "powder" }) {
  return (
    <article className="group relative text-center">
      <div className={`arch relative mx-auto aspect-[4/5] w-full max-w-[340px] overflow-hidden ${tone === "powder" ? "bg-sky/60" : "bg-powder"}`}>
        <Image
          src={agent.portrait}
          alt={`Portrait of ${agent.name}`}
          fill
          placeholder="blur"
          sizes="(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover saturate-[0.9] transition-transform duration-[1600ms] ease-[var(--ease-soft)] group-hover:scale-[1.05]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
      </div>
      <h3 className="display mt-7 text-[1.85rem]">
        <Link href={`/agents/${agent.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {agent.name}
        </Link>
      </h3>
      <p className="eyebrow mt-2 !text-[0.64rem]">{agent.title}</p>
      <p className="mx-auto mt-4 max-w-[30ch] text-[0.93rem] leading-relaxed text-slate">{agent.summary}</p>
    </article>
  );
}
