import type { Metadata } from "next";
import Image from "next/image";
import { images } from "@/content/images";
import { PageHero } from "@/components/PageHero";
import { Container, SectionHeading } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { ClosingCta } from "@/components/ClosingCta";
import { Horizon, Wave } from "@/components/Wave";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story, philosophy and values behind Emissaries Real Estate, a boutique brokerage built on relationships, trust and thoughtful representation.",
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
      <PageHero
        image={images.interiorStair}
        alt="A light-filled stairwell with timber treads and glass"
        eyebrow="About Emissaries"
        title={<>A softer approach <em>to finding home.</em></>}
        position="center 30%"
      />

      {/* Story */}
      <section className="py-24 md:py-36">
        <Container className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading eyebrow="Our story" title={<>Why we are <em>called emissaries.</em></>} />
            <Reveal delay={150} className="mt-10 hidden md:block">
              <Horizon className="h-6 w-48 text-mist" />
            </Reveal>
          </div>
          <Reveal delay={100} className="space-y-6 text-[1.075rem] leading-[1.85] text-slate md:col-span-6 md:col-start-7">
            <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.4rem] first-letter:leading-[0.8] first-letter:text-deep">
              An emissary is someone sent ahead on another’s behalf, trusted to represent them well. That is how we see our
              work. When you choose us, we go ahead for you: into the market, into negotiations, into the hundred details
              that sit between you and a new front door.
            </p>
            <p>
              Emissaries began as a small group of agents who wanted to practice real estate differently. Fewer clients,
              more attention. Less noise, more care. We believed buying or selling a home should feel personal and clear,
              not rushed or transactional.
            </p>
            <p>
              We are still a small team by choice. It means you will always know who is looking after you, and we will
              always know what matters to you.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Philosophy band with image */}
      <section className="relative">
        <Wave fill="#dceaf2" flip />
        <div className="bg-powder pb-24 pt-10 md:pb-32">
          <Container className="grid items-center gap-16 lg:grid-cols-12">
            <Reveal className="relative lg:col-span-6">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
                <Image src={images.introLivingRoom} alt="A warm living room filled with plants and natural light" fill placeholder="blur" sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
              </div>
            </Reveal>
            <div className="lg:col-span-5 lg:col-start-8">
              <SectionHeading
                eyebrow="Our philosophy"
                title={<>Real estate is <em>about people.</em></>}
                intro={
                  <>
                    <p>
                      Houses are bricks, glass and timber. Homes are where life happens. We try never to forget the
                      difference.
                    </p>
                    <p className="mt-4">
                      That means giving advice we would give our own families, being honest about trade-offs, and moving at
                      the pace that is right for you, not for the market or for us.
                    </p>
                  </>
                }
              />
            </div>
          </Container>
        </div>
        <Wave fill="#f8f7f3" className="-mt-px bg-powder" />
      </section>

      {/* Values */}
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow="What we value" title={<>Four promises <em>we keep.</em></>} align="center" />
          <ul className="mx-auto mt-20 grid max-w-5xl gap-x-16 gap-y-14 md:grid-cols-2">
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

      {/* Approach */}
      <section className="bg-ice py-24 md:py-32">
        <Container className="grid items-center gap-16 md:grid-cols-12">
          <div className="md:col-span-6">
            <SectionHeading
              eyebrow="Our approach"
              title={<>Boutique by design.</>}
              intro="We cap the number of clients each agent takes on at once. We share knowledge across the whole team. And we measure success by how people feel at the end, not just by the numbers."
            />
          </div>
          <Reveal delay={120} className="md:col-span-5 md:col-start-8">
            <figure className="border-l border-mist pl-8">
              <blockquote className="font-serif text-[1.9rem] italic leading-snug text-navy">
                “We’d rather help fewer people beautifully than many people adequately.”
              </blockquote>
              <figcaption className="mt-5 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-deep">The Emissaries team</figcaption>
            </figure>
          </Reveal>
        </Container>
      </section>

      <ClosingCta image={images.interiorWarmLounge} alt="A warm lounge with timber ceilings and soft afternoon light" />
    </>
  );
}
