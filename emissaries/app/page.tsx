import { ButtonLink } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { ClosingCta } from "@/components/ClosingCta";

const paths = [
  {
    title: "Buying a home",
    blurb: "We’ll help you find the right fit, understand your options, and feel good about your decisions.",
    href: "/buy",
    cta: "How we help buyers",
  },
  {
    title: "Selling a home",
    blurb: "We’ll help you prepare, present, and sell your home with a plan that makes sense for you.",
    href: "/sell",
    cta: "How we help sellers",
  },
  {
    title: "What’s next",
    blurb: "A move, a fresh start, or simply exploring your options. We’re happy to talk it through.",
    href: "/contact",
    cta: "Start a conversation",
  },
];

const pillars = [
  {
    title: "Personal attention",
    body: "You’ll work with people who know your name, understand your priorities, and take the time to listen.",
  },
  {
    title: "Transparency",
    body: "We’ll tell you what you need to know, even when it’s not necessarily what you want to hear.",
  },
  {
    title: "Communication",
    body: "You’ll know where things stand, what comes next, and who to call when questions come up.",
  },
  {
    title: "Thoughtful representation",
    body: "We’ll look out for your interests, help you weigh your options, and never pressure you into a decision.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section aria-label="Introduction" className="on-serenity border-b border-integrity/10 bg-serenity">
        <Container className="pb-24 pt-40 text-center md:pb-32 md:pt-52">
          <p className="eyebrow animate-rise">Emissaries Real Estate</p>
          <h1
            className="display animate-rise mx-auto mt-7 max-w-5xl text-[3.4rem] sm:text-7xl md:text-[7.5rem] md:leading-[0.95]"
            style={{ ["--rise-delay" as string]: "120ms" }}
          >
            Find your place <span className="muted">in the world.</span>
          </h1>
          <p className="lede animate-rise mx-auto mt-8 max-w-xl text-[1.35rem]" style={{ ["--rise-delay" as string]: "240ms" }}>
            Real estate, thoughtfully represented.
          </p>
          <div className="animate-rise mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4" style={{ ["--rise-delay" as string]: "360ms" }}>
            <ButtonLink href="/buy">Start your search</ButtonLink>
            <ButtonLink href="/contact" variant="link" className="!text-integrity">Let’s connect</ButtonLink>
          </div>
        </Container>
      </section>

      {/* Introduction: a statement bracketed by rules */}
      <section className="py-24 md:py-36">
        <Container>
          <SectionHeading
            eyebrow="Welcome to Emissaries"
            title={<>More than a transaction. <span className="muted">A place to belong.</span></>}
          />
          <Reveal delay={100} className="mt-14 grid gap-8 border-y border-integrity/80 py-10 md:grid-cols-12">
            <p className="text-[1.2rem] leading-relaxed text-integrity md:col-span-8">
              Finding a home is about more than the number of bedrooms or the neighborhood. It’s about finding a place that
              feels right for the life you’re building. We started Emissaries because we believe the people helping you get
              there matter, too. Buying or selling a home is personal, and we think it should be treated that way.
            </p>
            <div className="md:col-span-3 md:col-start-10 md:self-end md:text-right">
              <ButtonLink href="/about" variant="link">Our story</ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Three ways we help: a ruled three-column grid */}
      <section className="pb-24 md:pb-36">
        <Container>
          <SectionHeading eyebrow="How we help" title={<>Wherever you are <span className="muted">in the journey.</span></>} />
          <ul className="mt-14 grid border-t-2 border-integrity md:grid-cols-3">
            {paths.map((p, i) => (
              <Reveal
                as="li"
                key={p.title}
                delay={i * 100}
                className="flex flex-col border-b border-depth/15 py-10 md:border-b-0 md:border-l md:px-8 md:py-12 md:first:border-l-0 md:first:pl-0"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-structure">0{i + 1}</span>
                <h3 className="display mt-6 text-[2.1rem]">{p.title}</h3>
                <p className="mb-8 mt-3 leading-relaxed text-integrity/75">{p.blurb}</p>
                <div className="mt-auto">
                  <ButtonLink href={p.href} variant="link">{p.cta}</ButtonLink>
                </div>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {/* Philosophy: a flat Depth band */}
      <section className="bg-depth text-clarity">
        <Container className="py-24 md:py-32">
          <Reveal className="mx-auto max-w-4xl text-center">
            <p className="eyebrow !text-clarity">Our philosophy</p>
            <h2 className="display mt-6 text-[2.8rem] !text-clarity sm:text-6xl md:text-[5.25rem]">
              Rooted in relationships. <span className="text-serenity">Guided by trust.</span>
            </h2>
            <p className="mx-auto mt-8 max-w-2xl text-[1.2rem] leading-relaxed text-clarity/85">
              We’re a small team by choice. We’d rather get to know the people we work with than treat real estate like a
              numbers game. You’ll get honest advice, clear communication, and people who genuinely care about getting it
              right.
            </p>
          </Reveal>
          <ol className="mt-20 grid border-t-2 border-clarity sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-0">
            {pillars.map((p, i) => (
              <Reveal
                as="li"
                key={p.title}
                delay={i * 90}
                className="border-b border-clarity/25 py-8 lg:border-b-0 lg:border-l lg:border-clarity/25 lg:px-6 lg:first:border-l-0 lg:first:pl-0"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-serenity">0{i + 1}</span>
                <h3 className="display mt-4 text-[1.6rem] !text-clarity">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-clarity/85">{p.body}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
