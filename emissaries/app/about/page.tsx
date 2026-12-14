import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ClosingCta } from "@/components/ClosingCta";

export const metadata: Metadata = {
  title: { absolute: "About Emissaries Real Estate | Utah County" },
  description:
    "Learn about Emissaries Real Estate, a three-agent Utah County brokerage built on personal relationships, thoughtful representation, and trust.",
};

const values = [
  {
    title: "Listen first",
    body: "We’ll take the time to understand what you’re looking for before telling you what we think you need.",
  },
  {
    title: "Say it plainly",
    body: "Real estate can get complicated. We’ll explain things honestly and make sure you understand your options.",
  },
  {
    title: "Take care",
    body: "We know these decisions matter. We’ll treat your time, your money, and your trust accordingly.",
  },
  {
    title: "Stay close",
    body: "We’ll keep in touch, answer your questions, and make sure you know what’s happening along the way.",
  },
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
              An emissary is someone sent ahead on another person’s behalf. Someone trusted to represent their interests,
              look out for them, and help navigate unfamiliar territory. That’s where our name comes from. We see our role
              in much the same way. We go ahead for our clients, helping them understand the details, work through the
              decisions, and feel confident about the people representing them.
            </p>
            <p>
              We also believe the best relationships don’t come from trying to work with everyone. They come from having
              the time to actually know the people you’re working with. That’s why we’re a team of three. We want to be
              available, involved, and invested in the people we represent. To us, a successful experience isn’t just about
              getting to closing. It’s about how you felt getting there.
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
