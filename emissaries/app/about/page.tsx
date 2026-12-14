import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ClosingCta } from "@/components/ClosingCta";

export const metadata: Metadata = {
  title: "About",
  description: "The story and values behind Emissaries Real Estate, a boutique brokerage built on relationships, trust and thoughtful representation.",
};

const values = [
  { title: "Listen first", body: "We ask more than we tell. The right home starts with understanding the life it needs to hold." },
  { title: "Say it plainly", body: "Honest advice, even when it isn’t what you hoped to hear. You deserve the full picture." },
  { title: "Take care", body: "With your time, your money and your home. We treat every decision as if it were our own." },
  { title: "Stay close", body: "Many of our clients become friends. We’re still here long after the keys change hands." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Emissaries" title={<>A softer approach <span className="muted">to finding home.</span></>} />

      <section className="py-24 md:py-32">
        <Container className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading eyebrow="Our story" title={<>Why we are <span className="muted">called emissaries.</span></>} />
          </div>
          <Reveal delay={100} className="space-y-6 border-t-2 border-integrity pt-8 text-[1.15rem] leading-[1.7] text-integrity/75 md:col-span-6 md:col-start-7 md:mt-14">
            <p>
              An emissary is someone sent ahead on another’s behalf, trusted to represent them well. That is how we see our
              work. When you choose us, we go ahead for you: into the market, into negotiations, into the hundred details
              that sit between you and a new front door.
            </p>
            <p>
              We are a small team by choice. Fewer clients, more attention. It means you will always know who is looking
              after you, and we will always know what matters to you.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-depth/15 bg-serenity/30 py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="What we value" title={<>Four promises <span className="muted">we keep.</span></>} />
          <ul className="mt-14 grid border-t-2 border-integrity md:grid-cols-2">
            {values.map((v, i) => (
              <Reveal
                as="li"
                key={v.title}
                delay={i * 80}
                className="border-b border-depth/15 py-10 md:px-10 md:odd:border-r md:odd:pl-0 md:even:pr-0 md:[&:nth-last-child(-n+2)]:border-b-0"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-structure">0{i + 1}</span>
                <h3 className="display mt-4 text-[2rem]">{v.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-integrity/75">{v.body}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
