import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { images } from "@/content/images";
import { featuredProperties } from "@/content/properties";
import { featuredAgents } from "@/content/agents";
import { ButtonLink } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { Parallax } from "@/components/Parallax";
import { Container, SectionHeading } from "@/components/Section";
import { Horizon, Wave } from "@/components/Wave";
import { PropertyCard } from "@/components/PropertyCard";
import { AgentCard } from "@/components/AgentCard";
import { ClosingCta } from "@/components/ClosingCta";

const paths = [
  {
    title: "Buying a Home",
    blurb: "A patient search, honest advice and an advocate at every step.",
    href: "/buy",
    image: images.buyShingleHome,
    alt: "A shingled coastal home with a wide porch and lawn",
  },
  {
    title: "Selling a Home",
    blurb: "Your home, prepared with care and introduced to the right buyers.",
    href: "/sell",
    image: images.sellCoastalLiving,
    alt: "A calm living room in white and soft blue",
  },
  {
    title: "Finding Your Next Chapter",
    blurb: "Relocating, downsizing, starting over. We help you see what’s next.",
    href: "/contact",
    image: images.chapterGlassView,
    alt: "Glass doors opening onto a pool and the sea",
  },
];

const pillars = [
  { title: "Personal attention", body: "A small team, so you always know who is looking after you." },
  { title: "Transparency", body: "Clear advice, honest numbers and no surprises at the closing table." },
  { title: "Communication", body: "Timely updates in the way you prefer, and answers when you need them." },
  { title: "Thoughtful representation", body: "We advocate for you with care, never with pressure." },
];

export default function Home() {
  const [lead, ...rest] = featuredProperties();
  const team = featuredAgents();

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section data-hero aria-label="Introduction" className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
        <Parallax speed={0.18} className="absolute inset-0 -z-20">
          <div className="animate-settle absolute inset-0 scale-110">
            <Image
              src={images.heroPoolHouse}
              alt="A bright modern home beside a pool under a clear blue sky"
              fill
              priority
              placeholder="blur"
              sizes="100vw"
              className="object-cover object-[38%_center]"
            />
          </div>
        </Parallax>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/80 via-navy/20 to-navy/5" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/55 via-navy/10 to-transparent" />

        <Container className="pb-24 pt-48 md:pb-32">
          <div className="max-w-3xl">
            <p className="animate-rise text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-sky">
              Emissaries Real Estate
            </p>
            <h1
              className="animate-rise display mt-6 text-[3.3rem] !text-ivory sm:text-7xl md:text-[6.4rem] md:leading-[0.98]"
              style={{ ["--rise-delay" as string]: "150ms" }}
            >
              Find your place <br className="hidden sm:block" />
              <em className="text-powder">in the world.</em>
            </h1>
            <p
              className="animate-rise mt-7 flex items-center gap-4 text-lg text-ivory/90 md:text-xl"
              style={{ ["--rise-delay" as string]: "300ms" }}
            >
              <Horizon className="hidden h-4 w-16 text-sky sm:block" />
              Real estate, thoughtfully represented.
            </p>
            <div
              className="animate-rise mt-11 flex flex-wrap gap-4"
              style={{ ["--rise-delay" as string]: "450ms" }}
            >
              <ButtonLink href="/properties" variant="light" arrow>Explore Properties</ButtonLink>
              <ButtonLink href="/contact" variant="ghost-light">Let’s Connect</ButtonLink>
            </div>
          </div>
        </Container>

        <a
          href="#welcome"
          className="absolute bottom-24 right-6 hidden flex-col items-center gap-3 text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-ivory/80 sm:right-10 md:bottom-32 md:flex lg:right-14"
        >
          <span className="[writing-mode:vertical-rl]">Scroll</span>
          <span aria-hidden className="animate-drift block h-12 w-px bg-ivory/60" />
        </a>
        <Wave fill="#f8f7f3" className="absolute inset-x-0 -bottom-px" />
      </section>

      {/* ---------------- Brand introduction ---------------- */}
      <section id="welcome" className="scroll-mt-20 py-24 md:py-36">
        <Container className="grid items-center gap-16 md:grid-cols-12 md:gap-10">
          <div className="relative md:col-span-6 lg:col-span-5">
            <Reveal className="arch relative aspect-[4/5] overflow-hidden bg-powder">
              <Image
                src={images.introLivingRoom}
                alt="A sunlit living room with plants, linen and warm wood"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 38vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </Reveal>
            <Reveal
              delay={250}
              className="absolute -bottom-10 -right-4 hidden w-[44%] overflow-hidden rounded-2xl border-[6px] border-ivory shadow-[0_30px_60px_-30px_rgba(34,56,74,0.45)] sm:block md:-right-10"
            >
              <div className="relative aspect-square">
                <Image src={images.interiorStair} alt="" fill placeholder="blur" sizes="20vw" className="object-cover" />
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-6 md:pl-8 lg:col-span-6 lg:col-start-7 lg:pl-0">
            <SectionHeading
              eyebrow="Welcome to Emissaries"
              title={
                <>
                  More than a transaction. <em className="text-deep">A place to belong.</em>
                </>
              }
            />
            <Reveal delay={120}>
              <p className="lede mt-8 max-w-xl">
                Finding the right place is about more than square footage or a street address. It’s about discovering where
                life happens, memories are made, and new chapters begin. At Emissaries Real Estate, we believe the experience
                of getting there should feel just as meaningful.
              </p>
              <div className="mt-10 flex items-center gap-8">
                <ButtonLink href="/about" variant="outline" arrow>Our Story</ButtonLink>
                <span className="font-script text-3xl text-mist">with care</span>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------------- Explore real estate ---------------- */}
      <section className="relative bg-gradient-to-b from-ivory via-sand/50 to-ivory pb-16 pt-10 md:pb-24">
        <Container>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow="Explore Real Estate" title={<>Wherever you are <em>in the journey.</em></>} />
            <Reveal delay={100} className="max-w-sm">
              <p className="lede">Three ways we help. Each one begins with a conversation about what home means to you.</p>
            </Reveal>
          </div>

          <ul className="mt-16 grid gap-6 md:grid-cols-3 md:gap-7">
            {paths.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 120} className={i === 1 ? "md:mt-20" : i === 2 ? "md:mt-8" : ""}>
                <Link
                  href={p.href}
                  className="group relative block overflow-hidden rounded-[1.75rem] focus-visible:rounded-[1.75rem]"
                >
                  <div className="relative aspect-[3/4] md:aspect-[4/5.4]">
                    <Image
                      src={p.image}
                      alt={p.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 768px) 32vw, 100vw"
                      className="object-cover transition-transform duration-[1800ms] ease-[var(--ease-soft)] group-hover:scale-[1.06]"
                    />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent transition-opacity md:via-navy/10 duration-700 group-hover:opacity-90" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-7 md:p-8">
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-sky">0{i + 1}</p>
                    <h3 className="display mt-3 text-[2rem] !text-ivory md:text-[2.2rem]">{p.title}</h3>
                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[var(--ease-soft)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] max-md:grid-rows-[1fr]">
                      <p className="overflow-hidden text-[0.95rem] leading-relaxed text-ivory/85">
                        <span className="block pt-3">{p.blurb}</span>
                      </p>
                    </div>
                    <span className="mt-5 inline-flex size-11 items-center justify-center rounded-full border border-ivory/50 text-ivory transition-all duration-500 group-hover:rotate-45 group-hover:border-ivory group-hover:bg-ivory group-hover:text-navy">
                      <ArrowUpRight aria-hidden className="size-5" strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {/* ---------------- Featured properties ---------------- */}
      <section className="py-24 md:py-32">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Featured Properties" title={<>Homes we’d be <em>proud to show you.</em></>} />
            <Reveal delay={100}>
              <ButtonLink href="/properties" variant="text" arrow>View all properties</ButtonLink>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-x-10 gap-y-16 lg:grid-cols-12">
            {lead && (
              <Reveal className="lg:sticky lg:top-28 lg:col-span-7 lg:self-start">
                <PropertyCard p={lead} large sizes="(min-width: 1024px) 58vw, 100vw" />
              </Reveal>
            )}
            <div className="grid gap-16 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-12">
              {rest.map((p, i) => (
                <Reveal key={p.slug} delay={150 + i * 120}>
                  <PropertyCard p={p} sizes="(min-width: 1024px) 38vw, (min-width: 640px) 50vw, 100vw" />
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Meet the agents ---------------- */}
      <section className="relative">
        <Wave fill="#dceaf2" />
        <div className="bg-powder pb-12 pt-12 md:pb-16">
          <Container>
            <div className="grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-6">
                <SectionHeading eyebrow="Meet the Agents" title={<>The people who’ll <em>walk with you.</em></>} />
              </div>
              <Reveal delay={100} className="md:col-span-5 md:col-start-8">
                <p className="lede">
                  A small, close team. Every client works directly with an experienced agent, supported by everyone else.
                </p>
              </Reveal>
            </div>
            {/* Swipeable row on phones, a staggered trio from tablet up */}
            <ul className="-mx-6 mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:mx-0 sm:mt-20 sm:grid sm:grid-cols-2 sm:gap-16 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 lg:gap-10">
              {team.map((a, i) => (
                <Reveal as="li" key={a.slug} delay={i * 140} className={`w-[78%] shrink-0 snap-center sm:w-auto ${i === 1 ? "lg:mt-16" : ""}`}>
                  <AgentCard agent={a} tone="powder" />
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-20 text-center">
              <ButtonLink href="/agents" variant="outline" arrow>Meet the Whole Team</ButtonLink>
            </Reveal>
          </Container>
        </div>
      </section>

      {/* ---------------- Philosophy ---------------- */}
      <div className="bg-powder"><Wave fill="#b9d4e5" /></div>
      <section className="relative -mt-px overflow-hidden bg-sky text-navy">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-10 size-[520px] rounded-full bg-powder/60 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 size-[460px] rounded-full bg-ice/60 blur-3xl" />
        <svg aria-hidden viewBox="0 0 1440 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-6 h-40 w-full text-ivory/50 md:h-56">
          <path d="M-20 120C200 60 380 170 640 120S1080 30 1460 90" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M-20 150C240 90 420 190 680 150S1100 70 1460 120" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <Container className="relative pb-28 pt-16 md:pb-36 md:pt-24">
          <Reveal className="mx-auto max-w-4xl text-center">
            <p className="eyebrow !text-navy/70">Our Philosophy</p>
            <h2 className="display mt-6 text-[2.8rem] sm:text-6xl md:text-[5rem]">
              Rooted in relationships. <br className="hidden md:block" />
              <em className="text-deep">Guided by trust.</em>
            </h2>
            <p className="mx-auto mt-8 max-w-2xl text-[1.08rem] leading-relaxed text-navy/80">
              We take on fewer clients so we can give each one more. You’ll hear from us often, understand every decision, and
              never feel rushed toward one.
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
        <Wave fill="#f8f7f3" className="relative -mb-px" />
      </section>

      {/* ---------------- Final CTA ---------------- */}
      <ClosingCta />
    </>
  );
}
