import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { Horizon, Wave } from "@/components/Wave";
import { ClosingCta } from "@/components/ClosingCta";

const paths = [
  { title: "Buying a Home", blurb: "A patient search, honest advice and an advocate at every step.", href: "/buy", tone: "bg-powder" },
  { title: "Selling a Home", blurb: "Your home, prepared with care and introduced to the right buyers.", href: "/sell", tone: "bg-sand" },
  { title: "Finding Your Next Chapter", blurb: "Relocating, downsizing, starting over. We help you see what’s next.", href: "/contact", tone: "bg-sky/70" },
];

const pillars = [
  { title: "Personal attention", body: "A small team, so you always know who is looking after you." },
  { title: "Transparency", body: "Clear advice, honest numbers and no surprises at the closing table." },
  { title: "Communication", body: "Timely updates in the way you prefer, and answers when you need them." },
  { title: "Thoughtful representation", body: "We advocate for you with care, never with pressure." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section aria-label="Introduction" className="relative flex min-h-[92svh] items-center overflow-hidden bg-gradient-to-b from-powder via-ice to-ivory">
        <div aria-hidden className="pointer-events-none absolute -right-40 top-10 size-[560px] rounded-full bg-sky/60 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 size-[420px] rounded-full bg-sand/80 blur-3xl" />
        <Container className="relative pb-20 pt-40">
          <p className="eyebrow animate-rise">Emissaries Real Estate</p>
          <h1
            className="display animate-rise mt-6 text-[3.4rem] sm:text-7xl md:text-[7rem] md:leading-[0.96]"
            style={{ ["--rise-delay" as string]: "150ms" }}
          >
            Find your place <br className="hidden sm:block" />
            <em className="text-deep">in the world.</em>
          </h1>
          <p className="animate-rise mt-8 flex items-center gap-4 text-lg text-slate md:text-xl" style={{ ["--rise-delay" as string]: "300ms" }}>
            <Horizon className="hidden h-4 w-16 text-mist sm:block" />
            Real estate, thoughtfully represented.
          </p>
          <div className="animate-rise mt-11 flex flex-wrap gap-4" style={{ ["--rise-delay" as string]: "450ms" }}>
            <ButtonLink href="/buy" arrow>Start Your Search</ButtonLink>
            <ButtonLink href="/contact" variant="outline">Let’s Connect</ButtonLink>
          </div>
        </Container>
      </section>

      {/* Introduction */}
      <section className="py-24 md:py-36">
        <Container className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading eyebrow="Welcome to Emissaries" title={<>More than a transaction. <em className="text-deep">A place to belong.</em></>} />
          </div>
          <Reveal delay={120} className="md:col-span-6 md:col-start-7 md:pt-12">
            <p className="lede">
              Finding the right place is about more than square footage or a street address. It’s about discovering where
              life happens, memories are made, and new chapters begin. At Emissaries Real Estate, we believe the experience
              of getting there should feel just as meaningful.
            </p>
            <div className="mt-10 flex items-center gap-8">
              <ButtonLink href="/about" variant="outline" arrow>Our Story</ButtonLink>
              <span className="font-script text-3xl text-mist">with care</span>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Three ways we help */}
      <section className="pb-24 md:pb-32">
        <Container>
          <SectionHeading eyebrow="How we help" title={<>Wherever you are <em>in the journey.</em></>} />
          <ul className="mt-14 grid gap-6 md:grid-cols-3">
            {paths.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 120}>
                <Link href={p.href} className={`group flex h-full flex-col rounded-[1.75rem] p-8 transition-transform duration-700 ease-[var(--ease-soft)] hover:-translate-y-1 md:p-10 ${p.tone}`}>
                  <span className="font-serif text-lg italic text-deep">0{i + 1}</span>
                  <h3 className="display mt-10 text-[2.1rem] md:mt-16">{p.title}</h3>
                  <p className="mb-8 mt-3 leading-relaxed text-charcoal/80">{p.blurb}</p>
                  <span className="mt-auto inline-flex size-11 items-center justify-center rounded-full border border-deep/30 text-deep transition-all duration-500 group-hover:rotate-45 group-hover:border-deep group-hover:bg-deep group-hover:text-ivory">
                    <ArrowUpRight aria-hidden className="size-5" strokeWidth={1.5} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {/* Philosophy */}
      <section className="relative">
        <Wave fill="#b9d4e5" />
        <div className="bg-sky">
          <Container className="pb-24 pt-12 md:pb-32 md:pt-16">
            <Reveal className="mx-auto max-w-4xl text-center">
              <p className="eyebrow !text-navy/70">Our Philosophy</p>
              <h2 className="display mt-6 text-[2.8rem] sm:text-6xl md:text-[5rem]">
                Rooted in relationships. <br className="hidden md:block" />
                <em className="text-deep">Guided by trust.</em>
              </h2>
              <p className="mx-auto mt-8 max-w-2xl text-[1.08rem] leading-relaxed text-navy/80">
                We take on fewer clients so we can give each one more. You’ll hear from us often, understand every decision,
                and never feel rushed toward one.
              </p>
            </Reveal>
            <ol className="mx-auto mt-20 grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {pillars.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 110} className="border-t border-navy/20 pt-6">
                  <span className="font-serif text-lg italic text-deep">0{i + 1}</span>
                  <h3 className="mt-2 font-serif text-[1.65rem] leading-tight text-navy">{p.title}</h3>
                  <p className="mt-3 text-[0.93rem] leading-relaxed text-navy/75">{p.body}</p>
                </Reveal>
              ))}
            </ol>
          </Container>
        </div>
        <Wave fill="#f8f7f3" flip className="-mt-px bg-sky" />
      </section>

      <ClosingCta />
    </>
  );
}
