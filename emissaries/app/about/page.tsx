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
      <PageHero eyebrow="About Emissaries" title={<>A softer approach <em className="text-deep">to finding home.</em></>} />

      <section className="py-24 md:py-32">
        <Container className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading eyebrow="Our story" title={<>Why we are <em>called emissaries.</em></>} />
          </div>
          <Reveal delay={100} className="space-y-6 text-[1.075rem] leading-[1.85] text-slate md:col-span-6 md:col-start-7">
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

      <section className="bg-ice py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="What we value" title={<>Four promises <em>we keep.</em></>} align="center" />
          <ul className="mx-auto mt-16 grid max-w-5xl gap-x-16 gap-y-12 md:grid-cols-2">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 90} className="flex gap-6">
                <span className="font-script text-5xl leading-none text-mist">{i + 1}</span>
                <div>
                  <h3 className="font-serif text-[1.9rem] text-navy">{v.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
