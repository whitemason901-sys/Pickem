import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { formatNumber, formatPrice, getProperty, properties } from "@/content/properties";
import { getAgent } from "@/content/agents";
import { Container } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Wave } from "@/components/Wave";
import { StatusTag } from "@/components/PropertyCard";
import { InquiryForm } from "@/components/InquiryForm";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProperty((await params).slug);
  if (!p) return {};
  return {
    title: `${p.street}, ${p.locality}`,
    description: p.headline,
    // Sample listings should never be indexed.
    robots: p.sample ? { index: false } : undefined,
  };
}

export default async function PropertyPage({ params }: Params) {
  const p = getProperty((await params).slug);
  if (!p) notFound();
  const agent = getAgent(p.agentSlug);
  const [hero, ...gallery] = p.gallery;

  const facts = [
    { label: "Bedrooms", value: p.beds },
    { label: "Bathrooms", value: p.baths },
    { label: "Interior", value: `${formatNumber(p.sqft)} sq ft` },
    ...(p.lotAcres ? [{ label: "Lot", value: `${p.lotAcres} acres` }] : []),
    ...(p.yearBuilt ? [{ label: "Built", value: p.yearBuilt }] : []),
  ];

  return (
    <>
      <section data-hero className="relative isolate flex min-h-[82svh] items-end overflow-hidden">
        <Image src={hero} alt={`${p.street}, exterior`} fill priority placeholder="blur" sizes="100vw" className="animate-settle -z-20 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/80 via-navy/20 to-navy/20" />
        <Container className="pb-24 pt-40 md:pb-32">
          <Link href="/properties" className="animate-rise mb-8 inline-flex items-center gap-2 text-[0.78rem] font-semibold tracking-[0.08em] text-ivory/90 hover:underline">
            <ArrowLeft aria-hidden className="size-4" /> All properties
          </Link>
          <div className="animate-rise"><StatusTag p={p} /></div>
          <h1 className="display animate-rise mt-5 text-5xl !text-ivory md:text-[4.6rem]" style={{ ["--rise-delay" as string]: "100ms" }}>
            {p.street}
          </h1>
          <p className="animate-rise mt-3 text-lg text-ivory/85" style={{ ["--rise-delay" as string]: "200ms" }}>
            {p.locality} · <span className="font-serif text-2xl text-ivory">{formatPrice(p.price)}</span>
          </p>
        </Container>
        <Wave fill="#f8f7f3" className="absolute inset-x-0 -bottom-px" />
      </section>

      <section className="py-20 md:py-28">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="display text-[2.2rem] md:text-[2.8rem]">{p.headline}</p>
              <div className="mt-8 space-y-5 text-[1.05rem] leading-[1.85] text-slate">
                {p.description.map((d) => <p key={d}>{d}</p>)}
              </div>
            </Reveal>
            <Reveal className="mt-12">
              <h2 className="eyebrow">Features</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-charcoal">
                    <Check aria-hidden className="size-4 text-mist" /> {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[1.75rem] bg-powder/70 p-8 lg:sticky lg:top-28">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-6">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-slate">{f.label}</dt>
                    <dd className="mt-1 font-serif text-[1.6rem] text-navy">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {agent && (
                <div className="mt-8 flex items-center gap-4 border-t border-deep/10 pt-6">
                  <div className="relative size-14 overflow-hidden rounded-full">
                    <Image src={agent.portrait} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div>
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-slate">Listing agent</p>
                    <Link href={`/agents/${agent.slug}`} className="font-serif text-xl text-navy hover:underline">{agent.name}</Link>
                  </div>
                </div>
              )}
              <a href="#inquire" className="mt-7 flex justify-center rounded-full bg-deep px-6 py-3.5 text-[0.82rem] font-semibold tracking-[0.06em] text-ivory transition-colors hover:bg-navy">
                Request a Private Showing
              </a>
            </div>
          </aside>
        </Container>
      </section>

      {gallery.length > 0 && (
        <section aria-label="Gallery" className="pb-24">
          <Container>
            <ul className="grid gap-5 md:grid-cols-6">
              {gallery.map((img, i) => (
                <Reveal
                  as="li"
                  key={img.src}
                  delay={i * 100}
                  className={`relative overflow-hidden rounded-2xl ${i === 0 ? "aspect-[4/3] md:col-span-4 md:row-span-2 md:aspect-auto" : "aspect-[4/3] md:col-span-2"}`}
                >
                  <Image src={img} alt={`${p.street}, interior view ${i + 1}`} fill placeholder="blur" sizes={i === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} className="object-cover" />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section id="inquire" className="scroll-mt-24 pb-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-script text-4xl text-deep">come and see</p>
            <h2 className="display mt-2 text-4xl">Ask about {p.street}</h2>
            <p className="mt-4 text-slate">We’ll reply within one business day to arrange a time that suits you.</p>
          </div>
          <div className="rounded-[2rem] bg-shell p-6 shadow-[0_30px_80px_-40px_rgba(34,56,74,0.35)] ring-1 ring-deep/5 sm:p-10 lg:col-span-7 lg:col-start-6">
            <InquiryForm kind="property" submitLabel="Send Inquiry" context={`Property: ${p.street}, ${p.locality}`} />
          </div>
        </Container>
      </section>
    </>
  );
}
